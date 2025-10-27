// server.js
import express from "express";
import bodyParser from "body-parser";
import dialogflow from "@google-cloud/dialogflow";
import { v4 as uuidv4 } from "uuid";

const app = express();
app.use(bodyParser.json());


const projectId = "chatbot-enry"; 
const credentialsPath = "./dialogflow-key.json";


process.env.GOOGLE_APPLICATION_CREDENTIALS = credentialsPath;


app.post("/api/dialogflow", async (req, res) => {
  const { text } = req.body;

  if (!text) {
    return res.status(400).send({ error: "no data sent" });
  }

  try {
    const sessionId = uuidv4();
    const sessionClient = new dialogflow.SessionsClient();
    const sessionPath = sessionClient.projectAgentSessionPath(projectId, sessionId);

    const request = {
      session: sessionPath,
      queryInput: {
        text: {
          text,
          languageCode: "en-US",
        },
      },
    };

    const responses = await sessionClient.detectIntent(request);
    const result = responses[0].queryResult;

    res.json({
      query: result.queryText,
      intent: result.intent?.displayName,
      reply: result.fulfillmentText,
    });
  } catch (err) {
    console.error("Dialogflow had an error:", err);
    res.status(500).send({ error: err.message });
  }
});

app.listen(3000, () => console.log("running on http://localhost:3000"));
