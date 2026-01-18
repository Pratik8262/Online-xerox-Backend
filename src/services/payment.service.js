const Razorpay = require('razorpay');
const crypto = require('crypto');
const supabase = require('../db');
const orderService = require('./order.service');

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

const createPaymentOrder = async (userId, orderId) => {
    // Get Order to verify amount and ownership
    const { data: order } = await supabase.from('orders').select('*').eq('id', orderId).single();
    if (!order) throw new Error('Order not found');

    if (order.user_id !== userId) throw new Error('Access denied');
    if (order.status !== 'pending') throw new Error('Order is not in pending state'); // Or allow retry?

    const amountInPaise = Math.round(order.total_amount * 100);

    const options = {
        amount: amountInPaise,
        currency: "INR",
        receipt: orderId,
        payment_capture: 1
        // notes
    };

    console.log('Creating Razorpay Order with options:', options);
    let rzpOrder;
    try {
        rzpOrder = await razorpay.orders.create(options);
    } catch (rzpError) {
        console.error('Razorpay API Error:', rzpError);
        throw new Error('Razorpay Order Creation Failed: ' + rzpError.message);
    }

    // Create Payment Record
    const { data: result, error } = await supabase.from('payments').insert([{
        order_id: orderId,
        transaction_id: rzpOrder.id,
        method: 'razorpay',
        amount: order.total_amount,
        status: 'created'
    }]).select('*').single();

    if (error) throw new Error(error.message);

    return { ...result, rzp_order_id: rzpOrder.id, rzp_key: process.env.RAZORPAY_KEY_ID };
};

const verifyPayment = async (data) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = data;

    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(body.toString())
        .digest('hex');

    const isAuthentic = expectedSignature === razorpay_signature;

    if (isAuthentic) {
        // Find payment record by transaction_id (razorpay order id stored there?) 
        // We stored rzpOrder.id in transaction_id?
        // Let's assume yes. Or we need to query by order_id.
        // But webhook/verify payload usually has the rzp order id.

        // Update Payment Status
        // We need to match the payment in DB.
        const { data: payment } = await supabase
            .from('payments')
            .select('*')
            .eq('transaction_id', razorpay_order_id)
            .single();

        if (payment) {
            // Update Payment
            await supabase.from('payments').update({ status: 'paid', paid_at: new Date() }).eq('id', payment.id);

            // Update Order Status
            await supabase.from('orders').update({ status: 'paid' }).eq('id', payment.order_id);

            // Log Order Status
            await supabase.from('order_status_logs').insert([{ order_id: payment.order_id, status: 'paid' }]);

            return { success: true };
        } else {
            // Payment record not found (create one? or error?)
            // Should verify amount match etc. But for simplicity:
            throw new Error('Payment record not found');
        }

    } else {
        throw new Error('Payment verification failed');
    }
};

const getShopStats = async (userId) => {
    // Get shop id
    const { data: shop } = await supabase.from('shops').select('id').eq('owner_id', userId).single();
    if (!shop) return { total_earnings: 0, total_orders: 0 };
    const shopId = shop.id;

    // Use RPC or separate counts because Supabase select count is restrictive?
    // Actually:
    const { count: total_orders } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true })
        .eq('shop_id', shopId)
        .in('status', ['paid', 'printing', 'completed']);

    // Sum is hard in Supabase JS without RPC.
    // Fetch all amounts? (Bad for scale)
    // Or users can install an aggregator view or RPC.
    // Let's fetch basic fields for now:
    const { data: orders } = await supabase
        .from('orders')
        .select('total_amount')
        .eq('shop_id', shopId)
        .in('status', ['paid', 'printing', 'completed']);

    const total_earnings = orders ? orders.reduce((sum, o) => sum + Number(o.total_amount), 0) : 0;

    return { total_orders: total_orders || 0, total_earnings };
}

module.exports = {
    createPaymentOrder,
    verifyPayment,
    getShopStats
};
