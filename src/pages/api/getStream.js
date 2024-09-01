import axios from "axios";

const apiUrl = "http://localhost:3001"

export default async function handler(Request, Response) {
    if(Request.method !== "POST") return Response.send({ error: "Invalid method" })
    const stream = await axios.post(`${apiUrl}/get-stream`, Request.body)
    Response.send(stream.data)
}