const supabase = require('../db');

const addPricing = async (shopId, data) => {
    const { print_type, paper_size, price_per_page } = data;

    // Validation done in controller or here?

    /*
  // Check duplicate?
  const existing = await sql`SELECT * FROM pricing WHERE shop_id = ${shopId} AND print_type = ${print_type} AND paper_size = ${paper_size}`;
  
  if (existing.length > 0) {
    // Update existing
    const result = await sql`
      UPDATE pricing SET price_per_page = ${price_per_page} WHERE id = ${existing[0].id} RETURNING *
    `;
    return result[0];
  }

  const result = await sql`
     INSERT INTO pricing (shop_id, print_type, paper_size, price_per_page)
     VALUES (${shopId}, ${print_type}, ${paper_size}, ${price_per_page})
     RETURNING *
  `;
  return result[0];
  */
    // Optimized Upsert? 
    // Let's stick to logic above for safety.

    /*
  const existing = await sql`SELECT * FROM pricing WHERE shop_id = ${shopId} AND print_type = ${print_type} AND paper_size = ${paper_size}`;
  
  if (existing.length > 0) {
    const result = await sql`UPDATE pricing SET price_per_page = ${price_per_page} WHERE id = ${existing[0].id} RETURNING *`;
    return result[0];
  }

  const result = await sql`INSERT INTO pricing (shop_id, print_type, paper_size, price_per_page) VALUES (${shopId}, ${print_type}, ${paper_size}, ${price_per_page}) RETURNING *`;
  return result[0];
  */

    // Using upsert would be cleaner if unique constraint exists, but here we do manual check
    const { data: existing, error: checkError } = await supabase
        .from('pricing')
        .select('*')
        .match({ shop_id: shopId, print_type, paper_size });

    if (checkError) throw new Error(checkError.message);

    if (existing.length > 0) {
        const { data: updated, error: updateError } = await supabase
            .from('pricing')
            .update({ price_per_page })
            .eq('id', existing[0].id)
            .select('*')
            .single();
        if (updateError) throw new Error(updateError.message);
        return updated;
    }

    const { data: inserted, error: insertError } = await supabase
        .from('pricing')
        .insert([{ shop_id: shopId, print_type, paper_size, price_per_page }])
        .select('*')
        .single();

    if (insertError) throw new Error(insertError.message);
    return inserted;
};

const addBulkPricing = async (shopId, pricingArray) => {
    const results = [];
    for (const item of pricingArray) {
        results.push(await addPricing(shopId, item));
    }
    return results;
};

const getPricingByShopId = async (shopId) => {
    const { data: result, error } = await supabase
        .from('pricing')
        .select('*')
        .eq('shop_id', shopId);

    if (error) throw new Error(error.message);
    return result;
};

const deletePricing = async (shopId, pricingId) => {
    const { data: result, error } = await supabase
        .from('pricing')
        .delete()
        .eq('id', pricingId)
        .eq('shop_id', shopId)
        .select('*')
        .single();

    if (error) throw new Error(error.message);
    if (!result) throw new Error('Pricing not found or unauthorized');
    return result;
}

module.exports = {
    addPricing,
    addBulkPricing,
    getPricingByShopId,
    deletePricing
};
