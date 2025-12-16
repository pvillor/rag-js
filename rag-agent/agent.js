import { GoogleGenAI } from '@google/genai'
import { ChromaClient } from "chromadb"

const client = new ChromaClient()
const collection = await client.getCollection({
  name: 'javascript-book'
})

const genai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_GEN_AI_API_KEY,
})

const userQuestion = 'what is a function?'

async function retrieve(question) {
  return collection.query({
    queryTexts: [question],
    nResults: 5
  })
}

const retrievedChunks = (await retrieve(userQuestion)).documents[0].join('\n\n==============\n\n')

const systemInstruction = `
  You are an expert in Javascript that will answer user questions.

  Answer the questions based on the provided following excerpts from the book "Eloquent Javascript".
  Refer in your answers the following excerpts, keep explict where starts the book reference.
  Add these excerpts to the answer when relevant.

  ${retrievedChunks}
`

const response = await genai.models.generateContent({
  model: 'gemini-2.0-flash',
  config: {
    systemInstruction
  },
  contents: userQuestion,
})
