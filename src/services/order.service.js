const supabase = require('../db');

const createOrder = async (userId, data) => {
    const { shop_id, print_type, paper_size, price_per_page, total_pages, total_amount, file_keys } = data;
    /* file_keys is array of { key, name, pages } */

    // Supabase JS does not support Transactions directly. 
    // Ideally, use an RPC or Edge Function.
    // For now, we do sequential inserts. If order create fails, we throw. 
    // If file insert fails, we might have orphan order (risk accepted for this limitation).

    const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert([{
            user_id: userId,
            shop_id,
            print_type,
            paper_size,
            price_per_page,
            total_pages,
            total_amount,
            status: 'pending'
        }])
        .select('*')
        .single();

    if (orderError) throw new Error(orderError.message);

    // Insert Files
    if (file_keys && file_keys.length > 0) {
        const filesToInsert = file_keys.map(file => ({
            order_id: order.id,
            file_key: file.key,
            file_name: file.name,
            pages: file.pages,
            print_type: file.print_type || 'BW',
            paper_size: file.paper_size || 'A4',
            copies: file.copies || 1,
            sides: file.sides || 'single'
        }));

        const { error: fileError } = await supabase
            .from('files')
            .insert(filesToInsert);

        if (fileError) {
            console.error('Failed to insert files for order:', order.id, fileError);
            // Rollback attempt: delete order?
            await supabase.from('orders').delete().eq('id', order.id);
            throw new Error('Failed to create order files');
        }
    }

    // Log Status
    await supabase.from('order_status_logs').insert([{ order_id: order.id, status: 'pending' }]);

    // Initial Payment Record (created) - Optional here or separate endpoint? 
    // Prompt: "Backend creates Razorpay order and returns details to frontend" -> This is likely in /api/payments.
    // Order creation just makes the order entity.

    return order;
};

const getMyOrders = async (userId) => {
    const { data: result, error } = await supabase
        .from('orders')
        .select('*, shops(shop_name)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);

    // Flatten if needed, but Supabase returns nested objects for joins
    // shops will be an object or array. One-to-many? Orders belongs to Shop.
    // Result structure: { ...orderFields, shops: { shop_name: '...' } }
    // Provide flat structure if frontend expects it
    return result.map(o => ({ ...o, shop_name: o.shops?.shop_name }));
};

const getShopOrders = async (shopOwnerId) => {
    // Find shop id first
    const { data: shop, error: shopError } = await supabase
        .from('shops')
        .select('id')
        .eq('owner_id', shopOwnerId)
        .single();

    if (!shop) return [];
    const shopId = shop.id;

    const { data: result, error } = await supabase
        .from('orders')
        .select('*, users(name, phone)')
        .eq('shop_id', shopId)
        .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);

    // Flatten
    return result.map(o => ({
        ...o,
        user_name: o.users?.name,
        user_phone: o.users?.phone
    }));
};

const getOrderById = async (orderId, userId, userRole) => {
    // Access control: User owns order OR User owns shop of order
    const { data: order, error } = await supabase
        .from('orders')
        .select('*, shops(shop_name, owner_id), users(name, phone)')
        .eq('id', orderId)
        .single();

    if (error || !order) throw new Error('Order not found');

    const shop_owner_id = order.shops?.owner_id;

    if (userRole === 'customer' && order.user_id !== userId) {
        throw new Error('Access denied');
    }
    if (userRole === 'shop' && shop_owner_id !== userId) {
        throw new Error('Access denied');
    }

    // Fetch files
    const { data: files } = await supabase.from('files').select('*').eq('order_id', orderId);
    order.files = files || [];

    // Fetch Payment
    const { data: payments } = await supabase.from('payments').select('*').eq('order_id', orderId);
    order.payments = payments || [];

    // Fetch Logs
    const { data: logs } = await supabase.from('order_status_logs').select('*').eq('order_id', orderId).order('changed_at', { ascending: false });
    order.logs = logs || [];

    // Flatten helper fields if frontend needs specific naming
    order.shop_name = order.shops?.shop_name;
    order.shop_owner_id = shop_owner_id;
    order.user_name = order.users?.name;
    order.user_phone = order.users?.phone;

    return order;
};

const updateOrderStatus = async (shopOwnerId, orderId, status) => {
    // Verify shop ownership
    const { data: order, error } = await supabase
        .from('orders')
        .select('*, shops(owner_id)')
        .eq('id', orderId)
        .single();

    if (error || !order) throw new Error('Order not found');

    if (order.shops?.owner_id !== shopOwnerId) throw new Error('Access denied');

    if (status === order.status) return order;

    // Update
    const { data: updated, error: updateError } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId)
        .select('*')
        .single();

    if (updateError) throw new Error(updateError.message);

    await supabase.from('order_status_logs').insert([{ order_id: orderId, status }]);

    return updated;
};

const cancelOrder = async (userId, orderId) => {
    // Only if pending?
    const { data: order, error } = await supabase.from('orders').select('*').eq('id', orderId).single();
    if (!order) throw new Error('Order not found');

    if (order.user_id !== userId) throw new Error('Access denied');
    if (order.status !== 'pending') throw new Error('Cannot cancel order that is not pending');

    const { data: updated, error: updateError } = await supabase
        .from('orders')
        .update({ status: 'cancelled' })
        .eq('id', orderId)
        .select('*')
        .single();

    if (updateError) throw new Error(updateError.message);

    await supabase.from('order_status_logs').insert([{ order_id: orderId, status: 'cancelled' }]);
    return updated;
}

module.exports = {
    createOrder,
    getMyOrders,
    getShopOrders,
    getOrderById,
    updateOrderStatus,
    cancelOrder
};
