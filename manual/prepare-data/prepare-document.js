import * as cheerio from "cheerio"
import { ChromaClient } from "chromadb"

const url = "https://eloquentjavascript.net/1st_edition/print.html"

const htmlString = await fetch(url).then(res => res.text())
const $ = cheerio.load(htmlString)

const documents = $('.block').toArray().map(block => $(block).text())

const client = new ChromaClient()
const collection = await client.createCollection({
  name: 'javascript-book'
})

await collection.add({
  documents: documents,
  metadatas: documents.map((_, idx) => ({ chapter: Math.floor(idx / 10) + 1 })),
  ids: documents.map((_, idx) => `doc-${idx + 1}`)
})