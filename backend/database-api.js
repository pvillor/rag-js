import { Pool } from 'pg'

const pool = new Pool({
  host: 'localhost',
  database: 'customer_chat_db',
  user: 'docker',
  password: 'docker'
})

export async function getCustomerInfo(email) {
  const customer = await getCustomerByEmail(email)
  const purchases = await getPurchasesByCustomerId(customer.id)

  return {
    customer,
    purchases
  }
}

async function getCustomerByEmail(email) {
  const query = `SELECT * FROM customers WHERE email = $1`

  return (await pool.query(query, [email])).rows[0]
}

async function getPurchasesByCustomerId(customerId) {
  const query = `SELECT * FROM purchases WHERE customer_id = $1`
  return (await pool.query(query, [customerId])).rows
}
