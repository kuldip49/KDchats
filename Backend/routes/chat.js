import express from "express";
// import Thread from "../models/Thread.js";
import getGeminiResponse from "../utils/openai.js";

const router = express.Router();
const memoryThreads = []; // Temporary in-memory storage

//test
router.post("/test", async(req, res) => {
    try {
        const thread = {
            threadId: "abc",
            title: "Testing New Thread2",
            messages: []
        };
        memoryThreads.push(thread);
        res.send(thread);
    } catch(err) {
        console.log(err);
        res.status(500).json({error: "Failed to save"});
    }
});

//Get all threads
router.get("/thread", async(req, res) => {
    try {
        res.json([...memoryThreads].sort((a,b) => b.updatedAt - a.updatedAt));
    } catch(err) {
        console.log(err);
        res.status(500).json({error: "Failed to fetch threads"});
    }
});

router.get("/thread/:threadId", async(req, res) => {
    const {threadId} = req.params;
    try {
        const thread = memoryThreads.find(t => t.threadId === threadId);
        if(!thread) {
            return res.status(404).json({error: "Thread not found"});
        }
        res.json(thread.messages);
    } catch(err) {
        console.log(err);
        res.status(500).json({error: "Failed to fetch chat"});
    }
});

router.delete("/thread/:threadId", async (req, res) => {
    const {threadId} = req.params;
    try {
        const idx = memoryThreads.findIndex(t => t.threadId === threadId);
        if(idx === -1) {
            return res.status(404).json({error: "Thread not found"});
        }
        memoryThreads.splice(idx, 1);
        res.status(200).json({success : "Thread deleted successfully"});
    } catch(err) {
        console.log(err);
        res.status(500).json({error: "Failed to delete thread"});
    }
});

router.post("/chat", async(req, res) => {
    const {threadId, message} = req.body;

    if(!threadId || !message) {
        return res.status(400).json({error: "missing required fields"});
    }

    try {
        let thread = memoryThreads.find(t => t.threadId === threadId);

        if(!thread) {
            //create a new thread
            thread = {
                threadId,
                title: message,
                messages: [{role: "user", content: message}],
                updatedAt: new Date()
            };
            memoryThreads.push(thread);
        } else {
            thread.messages.push({role: "user", content: message});
            thread.updatedAt = new Date();
        }

        const assistantReply = await getGeminiResponse(message);

        thread.messages.push({role: "assistant", content: assistantReply});
        thread.updatedAt = new Date();

        res.json({reply: assistantReply});
    } catch(err) {
        console.log(err);
        res.status(500).json({error: "something went wrong"});
    }
});

export default router;