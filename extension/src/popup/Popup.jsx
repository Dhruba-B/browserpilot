/* global chrome */
import { useState, useRef, useEffect, useCallback } from "react";
import {
    Box, Button, Typography, CircularProgress,
    ThemeProvider, createTheme, CssBaseline, IconButton, Tooltip,
    InputBase,
} from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import ArticleIcon from "@mui/icons-material/Article";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckIcon from "@mui/icons-material/Check";
import SendIcon from "@mui/icons-material/Send";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import SmartToyOutlinedIcon from "@mui/icons-material/SmartToyOutlined";
import HistoryIcon from "@mui/icons-material/History";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";

// ── Theme ─────────────────────────────────────────────────────────────────────
const BG = "#0e0e16";
const API_BASE_URL = "http://localhost:5000";

const theme = createTheme({
    palette: {
        mode: "dark",
        background: { default: BG, paper: BG },
        primary: { main: "#7c3aed" },
        divider: "rgba(255,255,255,0.07)",
        text: {
            primary: "#f5f5f5",
            secondary: "#d1d1d1",
            disabled: "#8d8d9e",
        },
    },
    typography: { fontFamily: "'DM Sans', sans-serif" },
    shape: { borderRadius: 10 },
    components: {
        MuiCssBaseline: {
            styleOverrides: `
                @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');
                *, *::before, *::after { box-sizing: border-box; }
                html, body, #root { margin: 0; padding: 0; background: ${BG}; }
                @keyframes shimmer {
                    0%   { background-position: 200% 0; }
                    100% { background-position: -200% 0; }
                }
                @keyframes blink {
                    0%, 100% { opacity: 1; }
                    50%      { opacity: 0.3; }
                }
                @keyframes fadeSlideIn {
                    from { opacity: 0; transform: translateY(6px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                @keyframes dotPulse {
                    0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
                    40%           { transform: scale(1);   opacity: 1; }
                }
            `,
        },
        MuiButton: { defaultProps: { disableElevation: true } },
    },
});

// ── Shimmer ───────────────────────────────────────────────────────────────────
function ShimmerLine({ width }) {
    return (
        <Box sx={{
            height: 9, borderRadius: 1, mb: 1, width,
            background: "linear-gradient(90deg, #1a1a26 25%, #242432 50%, #1a1a26 75%)",
            backgroundSize: "200% 100%",
            animation: "shimmer 1.4s ease-in-out infinite",
        }} />
    );
}

// ── Typing indicator ──────────────────────────────────────────────────────────
function TypingDots() {
    return (
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.4, py: 0.25 }}>
            {[0, 1, 2].map((i) => (
                <Box key={i} sx={{
                    width: 5, height: 5, borderRadius: "50%", bgcolor: "#7c3aed",
                    animation: `dotPulse 1.2s ease-in-out ${i * 0.2}s infinite`,
                }} />
            ))}
        </Box>
    );
}

// ── Chat message bubble ───────────────────────────────────────────────────────
function ChatMessage({ role, text }) {
    const isUser = role === "user";
    return (
        <Box sx={{
            display: "flex", gap: 1, mb: 1.5,
            flexDirection: isUser ? "row-reverse" : "row",
            animation: "fadeSlideIn 0.2s ease",
        }}>
            {/* Avatar */}
            <Box sx={{
                width: 22, height: 22, flexShrink: 0, borderRadius: 1,
                bgcolor: isUser ? "#1e1e2e" : "#1b1035",
                border: "1px solid",
                borderColor: isUser ? "rgba(255,255,255,0.08)" : "rgba(139,92,246,0.25)",
                display: "flex", alignItems: "center", justifyContent: "center",
                mt: 0.25,
            }}>
                {isUser
                    ? <PersonOutlineIcon sx={{ fontSize: 13, color: "text.disabled" }} />
                    : <SmartToyOutlinedIcon sx={{ fontSize: 13, color: "#a78bfa" }} />}
            </Box>

            {/* Bubble */}
            <Box sx={{
                maxWidth: "78%",
                bgcolor: isUser ? "#16162a" : "#12111e",
                border: "1px solid",
                borderColor: isUser ? "rgba(255,255,255,0.07)" : "rgba(124,58,237,0.18)",
                borderRadius: isUser ? "10px 2px 10px 10px" : "2px 10px 10px 10px",
                px: 1.5, py: 1,
            }}>
                <Typography sx={{
                    fontSize: 12, lineHeight: 1.65, color: "text.secondary",
                    whiteSpace: "pre-wrap", wordBreak: "break-word",
                }}>
                    {text}
                </Typography>
            </Box>
        </Box>
    );
}

// ── Popup ─────────────────────────────────────────────────────────────────────
function Popup() {
    // — page tools state —
    const [content, setContent] = useState("");
    const [summary, setSummary] = useState("");
    const [loading, setLoading] = useState(false);
    const [activeLabel, setActiveLabel] = useState("output");
    const [copied, setCopied] = useState(false);

    // — chat state —
    const [messages, setMessages] = useState([]);
    const [question, setQuestion] = useState("");
    const [chatLoading, setChatLoading] = useState(false);
    const [conversationId, setConversationId] = useState(null);
    const [conversations, setConversations] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [historyError, setHistoryError] = useState("");
    const [activeConversationTitle, setActiveConversationTitle] = useState("");
    const chatEndRef = useRef(null);

    const loadConversations = useCallback(async () => {
        setHistoryLoading(true);
        setHistoryError("");

        try {
            const response = await fetch(`${API_BASE_URL}/api/conversations`);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data?.message || "Failed to load conversations");
            }

            setConversations(Array.isArray(data) ? data : []);
        } catch (error) {
            setHistoryError(error.message);
        } finally {
            setHistoryLoading(false);
        }
    }, []);

    useEffect(() => {
        const timerId = window.setTimeout(() => {
            loadConversations();
        }, 0);

        return () => window.clearTimeout(timerId);
    }, [loadConversations]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, chatLoading]);

    // — page tools handlers —
    const sendMsg = (onResponse) => {
        setLoading(true);
        chrome.runtime.sendMessage({ type: "GET_CURRENT_PAGE_CONTENT" }, (response) => {
            setLoading(false);
            if (response?.error) {
                setActiveLabel("error");
                setSummary("Could not connect. Try reloading the tab.");
                return;
            }
            onResponse(response);
        });
    };

    const handleSummarize = () => {
        setContent(""); setSummary(""); setActiveLabel("summary");
        sendMsg((r) => setSummary(r.summary || "No summary returned."));
    };

    const handleContent = () => {
        setContent(""); setSummary(""); setActiveLabel("content");
        sendMsg((r) => setContent((r.content || "").slice(0, 500)));
    };

    const handleCopy = () => {
        if (!displayText) return;
        navigator.clipboard.writeText(displayText).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    // — chat handler —
    const handleNewConversation = () => {
        setConversationId(null);
        setActiveConversationTitle("");
        setMessages([]);
        setQuestion("");
    };

    const handleOpenConversation = async (id) => {
        if (historyLoading || chatLoading) return;

        setHistoryLoading(true);
        setHistoryError("");

        try {
            const response = await fetch(`${API_BASE_URL}/api/conversations/${id}`);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data?.message || "Failed to open conversation");
            }

            setConversationId(data.id);
            setActiveConversationTitle(data.pageTitle || data.pageUrl || "Saved conversation");
            setMessages(
                (data.messages || []).map((message) => ({
                    role: message.role,
                    text: message.content,
                })),
            );
        } catch (error) {
            setHistoryError(error.message);
        } finally {
            setHistoryLoading(false);
        }
    };

    const handleAsk = () => {
        const q = question.trim();
        if (!q || chatLoading) return;

        setMessages((prev) => [...prev, { role: "user", text: q }]);
        setQuestion("");
        setChatLoading(true);

        chrome.runtime.sendMessage({
            type: "CHAT_WITH_PAGE",
            question: q,
            conversationId,
        }, (response) => {
            setChatLoading(false);
            if (response?.error) {
                setMessages((prev) => [...prev, {
                    role: "assistant",
                    text: `Error: ${response.error}`,
                }]);
                return;
            }
            if (response?.conversationId) {
                setConversationId(response.conversationId);
            }
            if (!activeConversationTitle) {
                setActiveConversationTitle("Current page");
            }
            setMessages((prev) => [...prev, {
                role: "assistant",
                text: response?.answer || response?.reply || JSON.stringify(response),
            }]);
            loadConversations();
        });
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleAsk();
        }
    };

    const displayText = activeLabel === "content" ? content : summary;
    const hasContent = !!displayText && !loading;

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />

            <Box sx={{ width: 400, bgcolor: BG, overflow: "hidden" }}>

                {/* ── Header ──────────────────────────────────────────────── */}
                <Box sx={{
                    px: 2.25, py: 1.75,
                    display: "flex", alignItems: "center", gap: 1.25,
                    borderBottom: "1px solid", borderColor: "divider",
                    position: "relative",
                    "&::after": {
                        content: '""',
                        position: "absolute", bottom: -1, left: 0, width: 80, height: 1,
                        background: "linear-gradient(90deg, rgba(124,58,237,0.7), transparent)",
                    },
                }}>
                    <Box sx={{
                        width: 32, height: 32, flexShrink: 0,
                        background: "linear-gradient(140deg, #1b1035, #2d1f60)",
                        border: "1px solid rgba(139,92,246,0.3)",
                        borderRadius: 1.5,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        boxShadow: "0 0 14px rgba(124,58,237,0.2)",
                    }}>
                        <AutoAwesomeIcon />
                    </Box>

                    <Box sx={{ flex: 1 }}>
                        <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: "text.primary", letterSpacing: "-0.01em", lineHeight: 1.25 }}>
                            BrowserPilot AI
                        </Typography>
                        <Typography sx={{ fontSize: 10.5, color: "text.disabled", letterSpacing: "0.01em", lineHeight: 1.2 }}>
                            Intelligent page assistant
                        </Typography>
                    </Box>

                    <Box sx={{
                        display: "flex", alignItems: "center", gap: 0.6,
                        bgcolor: "rgba(16,185,129,0.07)",
                        border: "1px solid rgba(16,185,129,0.18)",
                        borderRadius: 10, px: 1, py: 0.5,
                    }}>
                        <Box sx={{
                            width: 5, height: 5, borderRadius: "50%",
                            bgcolor: "#10b981", boxShadow: "0 0 6px #10b981",
                            animation: "blink 2.5s ease-in-out infinite",
                        }} />
                        <Typography sx={{ fontSize: 9.5, fontWeight: 600, color: "#10b981", fontFamily: "'DM Mono', monospace", letterSpacing: "0.07em" }}>
                            ACTIVE
                        </Typography>
                    </Box>
                </Box>

                {/* ── Action Buttons ───────────────────────────────────────── */}
                <Box sx={{ px: 2.25, pt: 2, pb: 1.5, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
                    <Button
                        fullWidth onClick={handleSummarize} disabled={loading}
                        startIcon={
                            loading && activeLabel === "summary"
                                ? <CircularProgress size={12} sx={{ color: "#a78bfa" }} />
                                : <AutoAwesomeIcon sx={{ fontSize: "15px !important" }} />
                        }
                        sx={{
                            fontSize: 12.5, textTransform: "none", fontWeight: 500, py: 1,
                            background: "linear-gradient(135deg, #4c1d95, #5b21b6)",
                            color: "#ddd6fe",
                            border: "1px solid rgba(139,92,246,0.35)",
                            borderRadius: 2,
                            "&:hover": { background: "linear-gradient(135deg, #5b21b6, #6d28d9)", boxShadow: "0 0 18px rgba(124,58,237,0.25)" },
                            "&.Mui-disabled": { opacity: 0.4, color: "#ddd6fe" },
                            transition: "all 0.15s ease",
                        }}
                    >
                        {loading && activeLabel === "summary" ? "Analyzing…" : "Summarize page"}
                    </Button>

                    <Button
                        fullWidth onClick={handleContent} disabled={loading}
                        startIcon={
                            loading && activeLabel === "content"
                                ? <CircularProgress size={12} sx={{ color: "text.secondary" }} />
                                : <ArticleIcon sx={{ fontSize: "15px !important" }} />
                        }
                        sx={{
                            fontSize: 12.5, textTransform: "none", fontWeight: 500, py: 1,
                            bgcolor: "#16161f",
                            color: "text.secondary",
                            border: "1px solid", borderColor: "divider",
                            borderRadius: 2,
                            "&:hover": { bgcolor: "#1e1e2a", color: "text.primary", borderColor: "rgba(255,255,255,0.12)" },
                            "&.Mui-disabled": { opacity: 0.4 },
                            transition: "all 0.15s ease",
                        }}
                    >
                        {loading && activeLabel === "content" ? "Fetching…" : "Raw content"}
                    </Button>
                </Box>

                {/* ── Output Card ──────────────────────────────────────────── */}
                <Box sx={{ px: 2.25, pb: 2 }}>
                    <Box sx={{
                        bgcolor: "#0b0b12",
                        border: "1px solid",
                        borderColor: hasContent ? "rgba(255,255,255,0.09)" : "divider",
                        borderRadius: 2, overflow: "hidden",
                        transition: "border-color 0.25s",
                    }}>
                        <Box sx={{
                            px: 1.75, py: 0.9,
                            display: "flex", alignItems: "center",
                            borderBottom: "1px solid", borderColor: "divider", minHeight: 34,
                        }}>
                            <Typography sx={{
                                fontSize: 10, fontWeight: 500, letterSpacing: "0.08em",
                                textTransform: "uppercase", fontFamily: "'DM Mono', monospace",
                                color: hasContent ? "rgba(167,139,250,0.75)" : "text.disabled",
                                flex: 1, transition: "color 0.2s",
                            }}>
                                {activeLabel}
                            </Typography>
                            {hasContent && (
                                <Tooltip title={copied ? "Copied!" : "Copy to clipboard"} placement="left">
                                    <IconButton size="small" onClick={handleCopy} sx={{
                                        p: 0.5, borderRadius: 1,
                                        color: copied ? "#10b981" : "text.disabled",
                                        "&:hover": { bgcolor: "#1c1c28", color: copied ? "#10b981" : "text.secondary" },
                                        transition: "color 0.15s",
                                    }}>
                                        {copied ? <CheckIcon sx={{ fontSize: 13 }} /> : <ContentCopyIcon sx={{ fontSize: 13 }} />}
                                    </IconButton>
                                </Tooltip>
                            )}
                        </Box>
                        <Box sx={{
                            px: 1.75, py: 1.5, maxHeight: 180, overflowY: "auto",
                            "&::-webkit-scrollbar": { width: 3 },
                            "&::-webkit-scrollbar-track": { background: "transparent" },
                            "&::-webkit-scrollbar-thumb": { background: "#2a2a3c", borderRadius: 4 },
                        }}>
                            {loading ? (
                                <Box sx={{ pt: 0.5 }}>
                                    <ShimmerLine width="86%" />
                                    <ShimmerLine width="71%" />
                                    <ShimmerLine width="79%" />
                                    <ShimmerLine width="53%" />
                                </Box>
                            ) : (
                                <Typography sx={{
                                    fontSize: 12.5, lineHeight: 1.7, whiteSpace: "pre-wrap",
                                    color: displayText ? "text.secondary" : "text.disabled",
                                    fontStyle: displayText ? "normal" : "italic",
                                }}>
                                    {displayText || "Run an action to see results"}
                                </Typography>
                            )}
                        </Box>
                    </Box>
                </Box>

                {/* ── Chat Divider ─────────────────────────────────────────── */}
                <Box sx={{ px: 2.25, pb: 1.5 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Box sx={{ flex: 1, height: "1px", bgcolor: "divider" }} />
                        <Box sx={{
                            display: "flex", alignItems: "center", gap: 0.6,
                            px: 1, py: 0.35,
                            border: "1px solid", borderColor: "divider",
                            borderRadius: 10,
                        }}>
                            <ChatBubbleOutlineIcon sx={{ fontSize: 10, color: "text.disabled" }} />
                            <Typography sx={{ fontSize: 9.5, color: "text.disabled", fontFamily: "'DM Mono', monospace", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                                Ask about this page
                            </Typography>
                        </Box>
                        <Box sx={{ flex: 1, height: "1px", bgcolor: "divider" }} />
                    </Box>
                </Box>

                {/* ── Chat Messages ────────────────────────────────────────── */}
                <Box sx={{ px: 2.25, pb: 1.5 }}>
                    <Box sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        mb: 1,
                    }}>
                        <HistoryIcon sx={{ fontSize: 14, color: "text.disabled" }} />
                        <Typography sx={{
                            flex: 1,
                            fontSize: 10,
                            color: "text.disabled",
                            fontFamily: "'DM Mono', monospace",
                            letterSpacing: "0.06em",
                            textTransform: "uppercase",
                        }}>
                            Previous chats
                        </Typography>
                        <Tooltip title="Refresh conversations">
                            <IconButton
                                size="small"
                                onClick={loadConversations}
                                disabled={historyLoading}
                                sx={{
                                    width: 24,
                                    height: 24,
                                    borderRadius: 1,
                                    color: "text.disabled",
                                    "&:hover": { bgcolor: "#1c1c28", color: "text.secondary" },
                                }}
                            >
                                {historyLoading
                                    ? <CircularProgress size={11} sx={{ color: "#a78bfa" }} />
                                    : <RefreshIcon sx={{ fontSize: 13 }} />}
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Start new conversation">
                            <IconButton
                                size="small"
                                onClick={handleNewConversation}
                                disabled={chatLoading}
                                sx={{
                                    width: 24,
                                    height: 24,
                                    borderRadius: 1,
                                    color: "text.disabled",
                                    "&:hover": { bgcolor: "#1c1c28", color: "text.secondary" },
                                }}
                            >
                                <AddIcon sx={{ fontSize: 14 }} />
                            </IconButton>
                        </Tooltip>
                    </Box>

                    {activeConversationTitle && (
                        <Typography sx={{
                            mb: 1,
                            fontSize: 11,
                            color: "#a78bfa",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                        }}>
                            {activeConversationTitle}
                        </Typography>
                    )}

                    {historyError && (
                        <Typography sx={{
                            mb: 1,
                            fontSize: 11,
                            color: "#fca5a5",
                            overflowWrap: "anywhere",
                        }}>
                            {historyError}
                        </Typography>
                    )}

                    <Box sx={{
                        display: "flex",
                        gap: 0.75,
                        overflowX: "auto",
                        pb: 0.25,
                        "&::-webkit-scrollbar": { height: 3 },
                        "&::-webkit-scrollbar-track": { background: "transparent" },
                        "&::-webkit-scrollbar-thumb": { background: "#2a2a3c", borderRadius: 4 },
                    }}>
                        {conversations.length === 0 && !historyLoading ? (
                            <Typography sx={{
                                fontSize: 11,
                                color: "text.disabled",
                                fontStyle: "italic",
                            }}>
                                No saved chats yet
                            </Typography>
                        ) : conversations.slice(0, 8).map((conversation) => {
                            const isActive = conversation.id === conversationId;
                            const title = conversation.pageTitle || "Untitled page";
                            const date = conversation.createdAt
                                ? new Date(conversation.createdAt).toLocaleDateString()
                                : "";

                            return (
                                <Button
                                    key={conversation.id}
                                    onClick={() => handleOpenConversation(conversation.id)}
                                    disabled={chatLoading}
                                    sx={{
                                        minWidth: 118,
                                        maxWidth: 142,
                                        justifyContent: "flex-start",
                                        alignItems: "flex-start",
                                        flexDirection: "column",
                                        textTransform: "none",
                                        bgcolor: isActive ? "#1b1035" : "#0b0b12",
                                        color: "text.secondary",
                                        border: "1px solid",
                                        borderColor: isActive ? "rgba(139,92,246,0.45)" : "divider",
                                        borderRadius: 1.5,
                                        px: 1,
                                        py: 0.75,
                                        "&:hover": {
                                            bgcolor: "#16162a",
                                            borderColor: "rgba(139,92,246,0.35)",
                                        },
                                    }}
                                >
                                    <Typography sx={{
                                        width: "100%",
                                        fontSize: 11,
                                        lineHeight: 1.25,
                                        overflow: "hidden",
                                        textOverflow: "ellipsis",
                                        whiteSpace: "nowrap",
                                        textAlign: "left",
                                    }}>
                                        {title}
                                    </Typography>
                                    <Typography sx={{
                                        width: "100%",
                                        mt: 0.25,
                                        fontSize: 9.5,
                                        color: "text.disabled",
                                        fontFamily: "'DM Mono', monospace",
                                        textAlign: "left",
                                    }}>
                                        {date}
                                    </Typography>
                                </Button>
                            );
                        })}
                    </Box>
                </Box>

                {messages.length > 0 && (
                    <Box sx={{
                        mx: 2.25, mb: 1.5,
                        maxHeight: 220, overflowY: "auto",
                        pr: 0.5,
                        "&::-webkit-scrollbar": { width: 3 },
                        "&::-webkit-scrollbar-track": { background: "transparent" },
                        "&::-webkit-scrollbar-thumb": { background: "#2a2a3c", borderRadius: 4 },
                    }}>
                        {messages.map((msg, i) => (
                            <ChatMessage key={i} role={msg.role} text={msg.text} />
                        ))}
                        {chatLoading && (
                            <Box sx={{ display: "flex", gap: 1, mb: 1.5, animation: "fadeSlideIn 0.2s ease" }}>
                                <Box sx={{
                                    width: 22, height: 22, flexShrink: 0, borderRadius: 1,
                                    bgcolor: "#1b1035",
                                    border: "1px solid rgba(139,92,246,0.25)",
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    mt: 0.25,
                                }}>
                                    <SmartToyOutlinedIcon sx={{ fontSize: 13, color: "#a78bfa" }} />
                                </Box>
                                <Box sx={{
                                    bgcolor: "#12111e",
                                    border: "1px solid rgba(124,58,237,0.18)",
                                    borderRadius: "2px 10px 10px 10px",
                                    px: 1.5, py: 1,
                                }}>
                                    <TypingDots />
                                </Box>
                            </Box>
                        )}
                        <div ref={chatEndRef} />
                    </Box>
                )}

                {/* ── Chat Input ───────────────────────────────────────────── */}
                <Box sx={{ px: 2.25, pb: 2 }}>
                    <Box sx={{
                        display: "flex", alignItems: "flex-end", gap: 0,
                        bgcolor: "#0b0b12",
                        border: "1px solid",
                        borderColor: question ? "rgba(124,58,237,0.35)" : "divider",
                        borderRadius: 2, overflow: "hidden",
                        transition: "border-color 0.2s",
                        "&:focus-within": { borderColor: "rgba(124,58,237,0.45)" },
                    }}>
                        <InputBase
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Ask anything about this page…"
                            multiline
                            maxRows={3}
                            disabled={chatLoading}
                            sx={{
                                flex: 1, px: 1.5, py: 1.1,
                                fontSize: 12.5,
                                color: "text.primary",
                                fontFamily: "'DM Sans', sans-serif",
                                "& textarea": { color: "text.primary" },
                                "& textarea::placeholder": { color: "#44435a", opacity: 1 },
                            }}
                        />
                        <IconButton
                            size="small"
                            onClick={handleAsk}
                            disabled={!question.trim() || chatLoading}
                            sx={{
                                m: 0.75,
                                width: 28, height: 28,
                                bgcolor: question.trim() && !chatLoading ? "#5b21b6" : "transparent",
                                border: "1px solid",
                                borderColor: question.trim() && !chatLoading ? "rgba(139,92,246,0.5)" : "divider",
                                borderRadius: 1.5,
                                color: question.trim() && !chatLoading ? "#ddd6fe" : "text.disabled",
                                "&:hover": { bgcolor: "#6d28d9" },
                                "&.Mui-disabled": { opacity: 0.35 },
                                transition: "all 0.15s ease",
                            }}
                        >
                            {chatLoading
                                ? <CircularProgress size={11} sx={{ color: "#a78bfa" }} />
                                : <SendIcon sx={{ fontSize: 13 }} />}
                        </IconButton>
                    </Box>
                    <Typography sx={{ fontSize: 10, color: "text.disabled", mt: 0.6, pl: 0.25 }}>
                        Enter to send · Shift+Enter for newline
                    </Typography>
                </Box>

                {/* ── Footer ───────────────────────────────────────────────── */}
                <Box sx={{
                    px: 2.25, py: 1,
                    borderTop: "1px solid", borderColor: "divider",
                    display: "flex", alignItems: "center",
                }}>
                    <Typography sx={{ fontSize: 10, color: "text.disabled", fontFamily: "'DM Mono', monospace", letterSpacing: "0.04em" }}>
                        v0.1.0
                    </Typography>
                    {hasContent && (
                        <Typography sx={{ fontSize: 10, color: "text.disabled", fontFamily: "'DM Mono', monospace", ml: "auto" }}>
                            {displayText.length.toLocaleString()} chars
                        </Typography>
                    )}
                </Box>

            </Box>
        </ThemeProvider>
    );
}

export default Popup;
