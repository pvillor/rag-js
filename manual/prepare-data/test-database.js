import { ChromaClient } from "chromadb"

const client = new ChromaClient()
const collection = await client.getCollection({
  name: 'javascript-book'
})

console.log(await collection.query({
  queryTexts: ["first class functions"],
  nResults: 5
}))