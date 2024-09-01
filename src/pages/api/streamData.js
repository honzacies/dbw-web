import axios from "axios";

const apiUrl = "http://localhost:3001"

export default async function handler(Request, Response) {
    if(Request.method !== "POST") return Response.send({ error: "Invalid method" })
    const streamData = await axios.post(`${apiUrl}/stream-data`, Request.body)
    Response.send(streamData.data)
}