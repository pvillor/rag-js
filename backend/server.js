import cors from 'cors'
import express from 'express'
import { getCustomerInfo } from './database-api'
import { getAIResponse } from './ai-api'

const app = express()
app.use(express.json())
app.use(cors())

const port = process.env.PORT || 3333

const chatHistory = {}

app.post('/support', async (req, res) => {
  const { email } = req.body
  const { message } = req.body

  if (!(email in chatHistory)) {
    chatHistory[email] = []
  }

  chatHistory[email].push({ role: 'user', parts: [{ text: message }] })

  const customerInfo = await getCustomerInfo(email)
  const response = await getAIResponse(customerInfo, message)

  chatHistory[email].push({ role: 'model', parts: [{ text: response }] })

  res.send(JSON.stringify({ response }))
})

app.listen(port, () => {
  console.log(`AI API server is running on port ${port}`)
})
