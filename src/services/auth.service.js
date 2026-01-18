const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const supabase = require('../db');

const SALT_ROUNDS = 10;

const register = async ({ name, phone, email, password, role }) => {
    // Validate email or phone presence
    if (!email && !phone) {
        throw new Error('Either email or phone is required');
    }

    // Check if user exists
    /*
  const userCheck = await db.query(
    'SELECT * FROM users WHERE email = $1 OR phone = $2',
    [email || null, phone || null]
  );
  */
    // Postgres.js
    // const userCheck = await sql`SELECT * FROM users WHERE email = ${email || null} OR phone = ${phone || null}`;

    const { data: userCheck, error: checkError } = await supabase
        .from('users')
        .select('*')
        .or(`email.eq.${email},phone.eq.${phone}`);

    if (checkError) throw new Error(checkError.message);

    if (userCheck.length > 0) {
        throw new Error('User already exists with this email or phone');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // Insert user
    /*
  const result = await sql`
     INSERT INTO users (name, phone, email, password_hash, role)
     VALUES (${name}, ${phone || null}, ${email || null}, ${passwordHash}, ${role})
     RETURNING id, name, phone, email, role, created_at
  `;
  const newUser = result[0];
  */

    const { data: newUser, error: insertError } = await supabase
        .from('users')
        .insert([
            { name, phone: phone || null, email: email || null, password_hash: passwordHash, role }
        ])
        .select('id, name, phone, email, role, created_at')
        .single();

    if (insertError) throw new Error(insertError.message);

    // Generate Token
    const token = jwt.sign(
        { id: newUser.id, role: newUser.role },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    );

    return { user: newUser, token };
};

const login = async ({ identifier, password }) => {
    // Identifier can be email or phone
    // const userResult = await sql`SELECT * FROM users WHERE email = ${identifier} OR phone = ${identifier}`;

    const { data: userResult, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .or(`email.eq.${identifier},phone.eq.${identifier}`);

    if (fetchError) throw new Error(fetchError.message);

    if (userResult.length === 0) {
        throw new Error('Invalid credentials');
    }

    const user = userResult[0];

    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
        throw new Error('Invalid credentials');
    }

    const token = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    );

    // Remove password hash from response
    delete user.password_hash;

    return { user, token };
};

const getProfile = async (userId) => {
    // const result = await sql`SELECT id, name, phone, email, role, created_at FROM users WHERE id = ${userId}`;
    const { data: result, error } = await supabase
        .from('users')
        .select('id, name, phone, email, role, created_at')
        .eq('id', userId)
        .single();

    if (error || !result) {
        throw new Error('User not found');
    }
    return result;
};

const updateProfile = async (userId, data) => {
    // Allow updates to name, phone, email
    const { name, phone, email } = data;

    // Dynamic update with postgres.js -> Supabase
    const updateData = {};
    if (name) updateData.name = name;
    if (phone) updateData.phone = phone;
    if (email) updateData.email = email;

    if (Object.keys(updateData).length === 0) return await getProfile(userId);

    /*
    const result = await sql`
       UPDATE users SET ${sql(updateData)} WHERE id = ${userId}
       RETURNING id, name, phone, email, role, created_at
    `;
    */

    const { data: result, error } = await supabase
        .from('users')
        .update(updateData)
        .eq('id', userId)
        .select('id, name, phone, email, role, created_at')
        .single();

    if (error) throw new Error(error.message);

    return result;
};

module.exports = {
    register,
    login,
    getProfile,
    updateProfile
};
