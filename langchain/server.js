import express from 'express'
import cors from 'cors'
import { getAnswer } from './rag.js'

const app = express()

app.use(express.json())
app.use(cors())

app.post('/question-answer', async (req, res) => {
  const answer = await getAnswer(req.body.question)
  
  res.send({ response: answer })
})

app.listen(3333, () => {
  console.log('Server is running on port 3333')
})