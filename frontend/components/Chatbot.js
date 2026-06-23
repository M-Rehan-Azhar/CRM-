"use client";

import { useEffect, useState } from "react";
import { Bot, Send, X } from "lucide-react";
import { useRouter } from "next/navigation";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [customers, setCustomers] = useState([]);
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Type help to see CRM commands." }
  ]);
  const router = useRouter();
  const { logout } = useAuth();

  useEffect(() => {
    const loadCustomers = async () => {
      try {
        const data = await api.get("/customers");
        setCustomers(data);
      } catch (error) {
        setCustomers([]);
      }
    };

    if (open) {
      loadCustomers();
    }
  }, [open]);

  const addMessage = (sender, messageText) => {
    setMessages((current) => [...current, { sender, text: messageText }]);
  };

  const handleCommand = (command) => {
    const lower = command.toLowerCase().trim();

    if (lower === "help") {
      return "Available commands: help, show customers, add customer, generate invoice, dashboard, status, logout.";
    }

    if (lower === "show customers") {
      const names = customers.slice(0, 5).map((customer) => customer.name).join(", ");
      return customers.length
        ? `There are ${customers.length} customers. First customers: ${names}.`
        : "No customers loaded yet. Open the Customers page to refresh the list.";
    }

    if (lower === "add customer") {
      router.push("/customers/new");
      return "Opening the add customer form.";
    }

    if (lower === "generate invoice") {
      router.push("/invoices");
      return "Opening the invoice generation module.";
    }

    if (lower === "dashboard") {
      router.push("/dashboard");
      return "Opening the dashboard.";
    }

    if (lower === "status") {
      const lead = customers.filter((customer) => customer.status === "Lead").length;
      const active = customers.filter((customer) => customer.status === "Active").length;
      const inactive = customers.filter((customer) => customer.status === "Inactive").length;
      return `Customer status count: ${lead} leads, ${active} active, ${inactive} inactive.`;
    }

    if (lower === "logout") {
      logout();
      router.push("/login");
      return "You have been logged out.";
    }

    return "Sorry, I can only respond to predefined CRM commands.";
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!text.trim()) return;

    addMessage("user", text);
    addMessage("bot", handleCommand(text));
    setText("");
  };

  return (
    <div className="chatbot">
      {open ? (
        <div className="chatbot-panel">
          <div className="chatbot-head">
            <strong>CRM Chatbot</strong>
            <button className="btn btn-small" type="button" onClick={() => setOpen(false)} aria-label="Close chatbot">
              <X size={16} />
            </button>
          </div>

          <div className="chatbot-messages">
            {messages.map((message, index) => (
              <div key={`${message.sender}-${index}`} className={`message ${message.sender}`}>
                {message.text}
              </div>
            ))}
          </div>

          <form className="chatbot-form" onSubmit={handleSubmit}>
            <input value={text} onChange={(event) => setText(event.target.value)} placeholder="Type help" />
            <button className="btn btn-primary btn-small" type="submit" aria-label="Send command">
              <Send size={16} />
            </button>
          </form>
        </div>
      ) : (
        <button className="chatbot-toggle" type="button" onClick={() => setOpen(true)} aria-label="Open chatbot">
          <Bot size={24} />
        </button>
      )}
    </div>
  );
}
