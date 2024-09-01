import axios from "axios";

const apiUrl = "http://45.90.13.59:6666"

export default async function handler(Request, Response) {
    if(Request.method !== "POST") return Response.send({ error: "Invalid method" })
    const stream = await axios.post(`${apiUrl}/get-stream`, Request.body)
    Response.send(stream.data)
}
