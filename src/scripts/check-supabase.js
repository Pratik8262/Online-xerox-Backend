require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log('--- Supabase Connection Diagnostic ---');
console.log('URL:', supabaseUrl);
console.log('Key Length:', supabaseKey ? supabaseKey.length : 'MISSING');
console.log('Key Prefix:', supabaseKey ? supabaseKey.substring(0, 5) : 'N/A');

if (!supabaseUrl || !supabaseKey) {
    console.error('ERROR: Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkConnection() {
    try {
        console.log('1. Attempting to select from "users" (Auth Check Simulation)...');
        const email = 'test@example.com';
        const phone = '1234567890';

        const { data: userCheck, error: checkError } = await supabase
            .from('users')
            .select('*')
            .or(`email.eq.${email},phone.eq.${phone}`);

        if (checkError) {
            console.error('FAILED (Select):', checkError.message);
            console.error('Full Error:', checkError);
        } else {
            console.log('SUCCESS (Select): Query executed. Found rows:', userCheck.length);
        }

        console.log('\n2. Attempting to INSERT into "users"...');
        const { data: newUser, error: insertError } = await supabase
            .from('users')
            .insert([
                {
                    name: 'Test User',
                    phone: '9998887776',
                    email: 'test_script@example.com',
                    password_hash: 'hash',
                    role: 'customer'
                }
            ])
            .select()
            .single();

        if (insertError) {
            // specific error code 23505 is unique violation, which means table exists!
            if (insertError.code === '23505') {
                console.log('SUCCESS (Insert): Validation error (User exists), which means TABLE EXISTS properly.');
            } else {
                console.error('FAILED (Insert):', insertError.message);
                console.error('Full Error:', insertError);
            }
        } else {
            console.log('SUCCESS (Insert): Created user:', newUser.id);
            // Cleanup
            await supabase.from('users').delete().eq('id', newUser.id);
            console.log('Cleanup: Deleted test user.');
        }

    } catch (err) {
        console.error('EXCEPTION:', err);
    }
}

checkConnection();
