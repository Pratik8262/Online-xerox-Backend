const supabase = require('../db');

const createShop = async (userId, data) => {
    const { shop_name, address } = data;

    // Check if user already has a shop? Prompt doesn't specify one-shop-per-user, but usually shopkeeper has one shop.
    // Check if user already has a shop
    const { data: existing, error: checkError } = await supabase
        .from('shops')
        .select('*')
        .eq('owner_id', userId);

    if (checkError) throw new Error(checkError.message);

    if (existing.length > 0) {
        throw new Error('User already owns a shop');
    }

    const { data: result, error: insertError } = await supabase
        .from('shops')
        .insert([{ owner_id: userId, shop_name, address }])
        .select('*')
        .single();

    if (insertError) throw new Error(insertError.message);

    return result;
};

const getAllShops = async () => {
    // const result = await sql`SELECT * FROM shops WHERE is_active = true ORDER BY created_at DESC`;
    const { data: result, error } = await supabase
        .from('shops')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return result;
};

const getShopById = async (shopId) => {
    const { data: result, error } = await supabase
        .from('shops')
        .select('*')
        .eq('id', shopId)
        .single();

    if (error || !result) throw new Error('Shop not found');
    return result;
};

const getMyShop = async (userId) => {
    const { data: result, error } = await supabase
        .from('shops')
        .select('*')
        .eq('owner_id', userId)
        .single();

    if (error || !result) throw new Error('Shop not found for this user');
    return result;
};

const updateShop = async (userId, data) => {
    const { shop_name, address, is_active } = data;

    // Ensure shop belongs to user
    const shop = await getMyShop(userId);

    const updateData = {};
    if (shop_name) updateData.shop_name = shop_name;
    if (address) updateData.address = address;
    if (is_active !== undefined) updateData.is_active = is_active;

    if (Object.keys(updateData).length === 0) return shop;

    const { data: result, error } = await supabase
        .from('shops')
        .update(updateData)
        .eq('id', shop.id)
        .select('*')
        .single();

    if (error) throw new Error(error.message);
    return result;
};

const deleteShop = async (userId) => {
    // Soft delete or hard delete? "is_active boolean default true".
    // Prompt says "DELETE / -> shop role".
    // Let's do hard delete or soft delete. Given schema has is_active, maybe soft.
    // But usually DELETE verb implies removal.
    // Let's check dependencies. Pricing, Orders reference Shop.
    // Hard delete would fail if orders exist unless cascade.
    // I'll implement Soft Delete (set is_active=false) or simply delete.
    // Let's try Delete. If it fails, user can see error.

    // Check ownership
    const shop = await getMyShop(userId);

    const { data: result, error } = await supabase
        .from('shops')
        .delete()
        .eq('id', shop.id)
        .select('*')
        .single();

    if (error) throw new Error(error.message);
    return result;
};

module.exports = {
    createShop,
    getAllShops,
    getShopById,
    getMyShop,
    updateShop,
    deleteShop
};
