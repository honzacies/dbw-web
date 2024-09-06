import axios from "axios";

const apiUrl = "http://45.90.13.59:6666"

export default async function handler(Request, Response) {
    if(Request.method !== "GET") return Response.send({ error: "Invalid method" })
    const stream = await axios.get(`${apiUrl}/preview-stream/${Request.query.id}`, { responseType: "stream" })
    Response.setHeader("Content-Length", stream.headers['content-length'])
    Response.setHeader("Content-Type", stream.headers['content-type'])
    Response.send(stream.data)
}