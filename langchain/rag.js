import { CheerioWebBaseLoader } from '@langchain/community/document_loaders/web/cheerio'
import { Chroma } from '@langchain/community/vectorstores/chroma'
import { ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings } from '@langchain/google-genai'
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters'
import { pull } from 'langchain/hub'
import { Annotation, StateGraph } from '@langchain/langgraph'

const url = 'https://eloquentjavascript.net/1st_edition/print.html'
const cheerioLoader = new CheerioWebBaseLoader(
  url, { selector: '.block' }
)

const docs = await cheerioLoader.load()

const splitter = new RecursiveCharacterTextSplitter({ chunkSize: 1500, chunkOverlap: 300 })
const splitDocs = await splitter.splitDocuments(docs)

const embeddings = new GoogleGenerativeAIEmbeddings({
  apiKey: process.env.GOOGLE_GEN_AI_API_KEY,
  model: 'text-embedding-004',
  taskType: 'RETRIEVAL_DOCUMENT'
})

const vectorStore = new Chroma(embeddings, {
  collectionName: 'javascript-book-gemini-embeddings'
})

vectorStore.addDocuments(splitDocs)

const promptTemplate = await pull('rlm/rag-prompt')

const llm = new ChatGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GEN_AI_API_KEY,
  model: 'gemini-2.0-flash',
})

async function retrieve(state) {
  const retrievedDocs = await vectorStore.similaritySearch(state.question)

  return { docs: retrievedDocs }
}

async function generate(state) {
  const docs = state.docs.map(doc => doc.pageContent).join('\n\n')
  const prompt = await promptTemplate.invoke({
    questions: state.question,
    context: docs
  })

  const response = await llm.invoke(prompt)

  return { answer: response }
}

const StateAnnotation = Annotation.Root({
  question: Annotation,
  docs: Annotation,
  answer: Annotation,
})

const graph = new StateGraph(StateAnnotation)
  .addNode('retrieve', retrieve)
  .addNode('generate', generate)
  .addEdge('__start__', 'retrieve')
  .addEdge('retrieve', 'generate')
  .addEdge('generate', '__end__')
  .compile()


export async function getAnswer(question) {
  const inputs = { question }

  return await graph.invoke(inputs).then(result => {
    return result.answer.content
  })
}