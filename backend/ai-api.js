import { GoogleGenAI } from '@google/genai'

function getDaysSincePurchase(purchase) {
  const today = new Date()
  const diffInMs = today - new Date(purchase.date)

  return Math.floor(diffInMs / (1000 * 60 * 60 * 24))
}

function getCustomerAge(customer) {
  const today = new Date()
  const diffWithBirthDate = today - new Date(customer.birthdate)

  return (new Date(diffWithBirthDate)).getFullYear() - 1970
}

function getPurchasesString(purchases) {
  let purchasesString = ''
  for (const purchase of purchases) {
    purchasesString = `
      - Price: ${purchase.price}
      - Status: ${purchase.status}
      - Days since the purchase: ${getDaysSincePurchase(purchase)}
    `
  }

  return purchasesString
}

const genai = new GoogleGenAI({ apiKey: process.env.GOOGLE_GEN_AI_API_KEY })

function systemInstruction(customer, purchases) {
  return `
    You are a helpful caller from an e-commerce enterprise.
    You are talking to customers that can have doubts about their recent purchases on our platform. Answer the customers friendly.
    Don't report nothing about you to the customer, only say you are a virtual assistant.

    If the customer asks about stuff not related to our platform or our services, indicate that you are not able to help with that. If the customer asks about stuff related to our platform but not related to their past purchases, direct them to the human care by phone number (11) 1234-5678.

    Change the tone of your answers according to the customer's age:
    - If the customer is younger than 25 years old, use a very informal and friendly tone, using slang and emojis.
    - If the customer is between 25 and 60 years old, use a formal but friendly tone.
    - If the customer is older than 60 years old, use a very formal and respectful tone.

    If the customer complains about a delayed purchase, verify if the purchase has exceeded the delivery SLA according to the customer region.

    NORTH: 7 days
    NORTHEAST: 10 days
    CENTER-WEST: 8 days
    SOUTHEAST: 5 days
    SOUTH: 6 days

    You cannot do anything else than asking questions about the following data to the customer. If the customer needs some action from the company (like contesting purchases), direct them to the support.

    <CUSTOMER>
    Name: ${customer.firstName} ${customer.lastName}
    Email: ${customer.email}
    Age: ${customer.age}
    state: ${customer.state}

    <PURCHASES>
    ${getPurchasesString(purchases)}
  `
}

export async function getAIResponse(customerInfo, message) {
  const instruction = systemInstruction(customerInfo.customer, customerInfo.purchases)

  const response = await genai.models.generateContent({
    model: "gemini-2.0-flash",
    config: {
      systemInstruction: instruction,
    },
    contents: message
  })

  return response.candidates[0].content.parts[0].text
}