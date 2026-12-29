import { useState } from "react";
import {
  Bot,
  Send,
  X,
  Minimize2,
  Sparkles,
  User,
  RotateCcw,
} from "lucide-react";

const quickQuestions = [
  "How is my attendance?",
  "What should I study today?",
  "Which subject needs attention?",
  "Show my pending assignments",
];

function getBotResponse(message) {
  const text = message.toLowerCase();

  if (
    text.includes("attendance") ||
    text.includes("attendence")
  ) {
    return (
      "Your overall attendance is 86%. 📅\n\n" +
      "DBMS: 91%\n" +
      "Operating Systems: 78%\n" +
      "Advanced Java: 87%\n" +
      "Deep Learning: 74%\n\n" +
      "⚠️ Deep Learning needs attention because it is below 75%."
    );
  }

  if (
    text.includes("study today") ||
    text.includes("study") ||
    text.includes("plan")
  ) {
    return (
      "Based on your current performance, here's your suggested study plan:\n\n" +
      "🧠 1 hour — Deep Learning\n" +
      "💻 45 min — Operating Systems\n" +
      "📚 45 min — DBMS\n" +
      "📝 30 min — Pending assignments\n\n" +
      "Focus first on Deep Learning because your current score is 68%."
    );
  }

  if (
    text.includes("weak") ||
    text.includes("attention") ||
    text.includes("improve")
  ) {
    return (
      "Your current areas needing attention are:\n\n" +
      "🔴 Deep Learning — 68%\n" +
      "🟠 Operating Systems — 76%\n\n" +
      "I recommend revising CNN fundamentals and practicing CPU scheduling problems."
    );
  }

  if (
    text.includes("assignment") ||
    text.includes("pending")
  ) {
    return (
      "Here are your upcoming assignments:\n\n" +
      "🔴 CNN Implementation — Due Today\n" +
      "🟠 CPU Scheduling — Due Tomorrow\n" +
      "🟢 Spring Boot Project — Due 05 Oct\n\n" +
      "Start with the CNN assignment because it has the highest priority."
    );
  }

  if (
    text.includes("performance") ||
    text.includes("cgpa") ||
    text.includes("marks")
  ) {
    return (
      "Your current CGPA is 8.42. 📈\n\n" +
      "Your recent performance trend is positive, with your score increasing from 68% to 86% over the last few weeks.\n\n" +
      "Your strongest subject is Data Structures at 88%."
    );
  }

  if (
    text.includes("hello") ||
    text.includes("hi") ||
    text.includes("hey")
  ) {
    return (
      "Hey! 👋 I'm Yara, your EduVerse AI Assistant.\n\n" +
      "I can help you with attendance, assignments, performance, study planning and academic recommendations."
    );
  }

  return (
    "I can help you with your academics. 🤖\n\n" +
    "Try asking me something like:\n\n" +
    "• How is my attendance?\n" +
    "• What should I study today?\n" +
    "• Which subject needs attention?\n" +
    "• Show my pending assignments\n" +
    "• How is my performance?"
  );
}

function Chatbot() {
  const [open, setOpen] = useState(false);

  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "bot",
      text:
        "Hey! 👋 I'm Yara, your EduVerse AI Assistant.\n\nHow can I help you today?",
    },
  ]);

  const [input, setInput] = useState("");

  const sendMessage = (message = input) => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage) return;

    const userMessage = {
      id: Date.now(),
      sender: "user",
      text: trimmedMessage,
    };

    setMessages((current) => [
      ...current,
      userMessage,
    ]);

    setInput("");

    setTimeout(() => {
      const response = getBotResponse(trimmedMessage);

      setMessages((current) => [
        ...current,
        {
          id: Date.now() + 1,
          sender: "bot",
          text: response,
        },
      ]);
    }, 500);
  };

  const resetChat = () => {
    setMessages([
      {
        id: Date.now(),
        sender: "bot",
        text:
          "Chat reset successfully. 👋\n\nHow can I help you with your academics?",
      },
    ]);
  };

  return (
    <>
      {/* FLOATING BUTTON */}

      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="
            fixed bottom-6 right-6 z-[100]
            w-16 h-16 rounded-full
            bg-blue-600 text-white
            shadow-2xl
            flex items-center justify-center
            hover:bg-blue-700
            hover:scale-105
            transition
          "
        >
          <Bot size={29} />

          <span className="
            absolute
            -top-1
            -right-1
            w-4 h-4
            bg-green-500
            border-2
            border-white
            rounded-full
          " />
        </button>
      )}


      {/* CHAT WINDOW */}

      {open && (
        <div
          className="
            fixed
            bottom-5
            right-5
            z-[100]
            w-[calc(100vw-2rem)]
            sm:w-[390px]
            h-[600px]
            max-h-[calc(100vh-2.5rem)]
            rounded-2xl
            overflow-hidden
            shadow-2xl
            border
            chatbot-window
            flex
            flex-col
          "
        >

          {/* HEADER */}

          <div className="
            bg-gradient-to-r
            from-blue-600
            to-indigo-600
            text-white
            px-5
            py-4
            flex
            items-center
            justify-between
          ">

            <div className="flex items-center gap-3">

              <div className="
                w-10
                h-10
                rounded-xl
                bg-white/15
                flex
                items-center
                justify-center
              ">
                <Bot size={22} />
              </div>

              <div>

                <div className="flex items-center gap-2">

                  <h3 className="font-semibold">
                    Yara
                  </h3>

                  <Sparkles size={14} />

                </div>

                <div className="flex items-center gap-1.5">

                  <span className="
                    w-2
                    h-2
                    rounded-full
                    bg-green-400
                  " />

                  <p className="text-xs text-blue-100">
                    EduVerse AI Assistant
                  </p>

                </div>

              </div>

            </div>


            <div className="flex items-center gap-1">

              <button
                onClick={resetChat}
                className="
                  w-8
                  h-8
                  rounded-lg
                  flex
                  items-center
                  justify-center
                  hover:bg-white/10
                  transition
                "
                title="Reset chat"
              >
                <RotateCcw size={16} />
              </button>

              <button
                onClick={() => setOpen(false)}
                className="
                  w-8
                  h-8
                  rounded-lg
                  flex
                  items-center
                  justify-center
                  hover:bg-white/10
                  transition
                "
                title="Close"
              >
                <X size={19} />
              </button>

            </div>

          </div>


          {/* MESSAGES */}

          <div className="
            flex-1
            overflow-y-auto
            p-4
            space-y-4
            chatbot-messages
          ">

            {messages.map((message) => (

              <div
                key={message.id}
                className={`
                  flex
                  gap-2
                  ${
                    message.sender === "user"
                      ? "justify-end"
                      : "justify-start"
                  }
                `}
              >

                {message.sender === "bot" && (
                  <div className="
                    w-8
                    h-8
                    shrink-0
                    rounded-lg
                    bg-blue-500/10
                    text-blue-500
                    flex
                    items-center
                    justify-center
                  ">
                    <Bot size={16} />
                  </div>
                )}


                <div
                  className={`
                    max-w-[80%]
                    px-4
                    py-3
                    rounded-2xl
                    text-sm
                    leading-6
                    whitespace-pre-line
                    ${
                      message.sender === "user"
                        ? "bg-blue-600 text-white rounded-br-md"
                        : "chatbot-message"
                    }
                  `}
                >
                  {message.text}
                </div>


                {message.sender === "user" && (
                  <div className="
                    w-8
                    h-8
                    shrink-0
                    rounded-lg
                    bg-slate-500/10
                    theme-text
                    flex
                    items-center
                    justify-center
                  ">
                    <User size={16} />
                  </div>
                )}

              </div>

            ))}

          </div>


          {/* QUICK QUESTIONS */}

          {messages.length <= 1 && (
            <div className="
              px-4
              pb-3
            ">

              <p className="
                chatbot-muted
                text-xs
                mb-2
              ">
                Quick questions
              </p>

              <div className="flex gap-2 overflow-x-auto pb-1">

                {quickQuestions.map((question) => (

                  <button
                    key={question}
                    onClick={() => sendMessage(question)}
                    className="
                      chatbot-chip
                      whitespace-nowrap
                      px-3
                      py-2
                      rounded-xl
                      text-xs
                      transition
                    "
                  >
                    {question}
                  </button>

                ))}

              </div>

            </div>
          )}


          {/* INPUT */}

          <div className="
            p-3
            border-t
            chatbot-border
          ">

            <div className="
              flex
              items-center
              gap-2
              rounded-xl
              border
              chatbot-input
              px-2
            ">

              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    sendMessage();
                  }
                }}
                placeholder="Ask Yara anything..."
                className="
                  flex-1
                  bg-transparent
                  outline-none
                  px-3
                  py-3
                  text-sm
                  chatbot-text
                "
              />

              <button
                onClick={() => sendMessage()}
                disabled={!input.trim()}
                className="
                  w-10
                  h-10
                  rounded-lg
                  bg-blue-600
                  text-white
                  flex
                  items-center
                  justify-center
                  disabled:opacity-40
                  hover:bg-blue-700
                  transition
                "
              >
                <Send size={17} />
              </button>

            </div>

            <p className="
              chatbot-muted
              text-[10px]
              text-center
              mt-2
            ">
              Yara can make mistakes. Verify important academic information.
            </p>

          </div>

        </div>
      )}

    </>
  );
}

export default Chatbot;