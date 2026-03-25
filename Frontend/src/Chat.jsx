import "./Chat.css";
import React, { useContext, useState, useEffect, useRef, useCallback } from "react";
import { MyContext } from "./MyContext";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";

// Copy button component for code blocks
function CodeBlock({ children, className, ...props }) {
    const [copied, setCopied] = useState(false);
    const codeText = String(children).replace(/\n$/, "");

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(codeText);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.log("Failed to copy:", err);
        }
    };

    // Only add copy button for actual code blocks (with className from highlight)
    const isCodeBlock = /language-/.test(className || "");

    if (isCodeBlock) {
        return (
            <div className="codeBlockWrap">
                <div className="codeHeader">
                    <span className="codeLang">{(className || "").replace("language-", "").replace("hljs ", "")}</span>
                    <button className="copyBtn" onClick={handleCopy}>
                        <i className={copied ? "fa-solid fa-check" : "fa-regular fa-copy"}></i>
                        {copied ? " Copied!" : " Copy"}
                    </button>
                </div>
                <code className={className} {...props}>
                    {children}
                </code>
            </div>
        );
    }

    return <code className={className} {...props}>{children}</code>;
}

function Chat() {
    const {newChat, prevChats, reply, setPrompt} = useContext(MyContext);
    const [latestReply, setLatestReply] = useState(null);
    const chatEndRef = useRef(null);

    // Auto-scroll to bottom
    const scrollToBottom = useCallback(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [prevChats, latestReply, scrollToBottom]);

    useEffect(() => {
        if(reply === null) {
            setLatestReply(null);
            return;
        }

        if(!prevChats?.length) return;

        const content = reply.split(" ");

        let idx = 0;
        const interval = setInterval(() => {
            setLatestReply(content.slice(0, idx+1).join(" "));

            idx++;
            if(idx >= content.length) clearInterval(interval);
        }, 30); // Slightly faster for smoother feel

        return () => clearInterval(interval);

    }, [prevChats, reply])

    const quickPrompts = [
        { title: "🚀 Plan a trip", desc: "Help me plan a weekend getaway to the mountains." },
        { title: "🧠 Explain concepts", desc: "Explain quantum computing in simple terms." },
        { title: "💡 Brainstorm ideas", desc: "Give me 5 unique ideas for a hackathon project." },
        { title: "✉️ Write an email", desc: "Draft a professional email requesting a meeting." },
    ];

    const markdownComponents = {
        code: CodeBlock,
    };

    return (
        <div className="chats">
            {newChat && (
                <div className="chatsHeader">
                    <h1 className="greeting">
                        <span className="greetWave">👋</span> Hey, what can I help with?
                    </h1>
                    <p className="greetSub">I'm KDChat — your AI-powered assistant.</p>
                    <div className="quickPrompts">
                        {quickPrompts.map((p, i) => (
                            <div className="promptCard" key={i} onClick={() => setPrompt(p.desc)}>
                                <h4>{p.title}</h4>
                                <p>{p.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            
            {
                prevChats?.slice(0, -1).map((chat, idx) => 
                    <div className={chat.role === "user"? "userDiv" : "gptDiv"} key={idx}>
                        {
                            chat.role === "user"? 
                            <p className="userMessage">{chat.content}</p> : 
                            <ReactMarkdown rehypePlugins={[rehypeHighlight]} components={markdownComponents}>{chat.content}</ReactMarkdown>
                        }
                    </div>
                )
            }

            {
                prevChats?.length > 0  && (
                    <>
                        {
                            latestReply === null ? (
                                <div className="gptDiv" key={"non-typing"} >
                                <ReactMarkdown rehypePlugins={[rehypeHighlight]} components={markdownComponents}>{prevChats[prevChats.length-1].content}</ReactMarkdown>
                            </div>
                            ) : (
                                <div className="gptDiv" key={"typing"} >
                                 <ReactMarkdown rehypePlugins={[rehypeHighlight]} components={markdownComponents}>{latestReply}</ReactMarkdown>
                            </div>
                            )
                        }
                    </>
                )
            }
            <div ref={chatEndRef}></div>
        </div>
    )
}

export default Chat;