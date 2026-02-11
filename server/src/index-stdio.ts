#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
    CallToolRequestSchema,
    ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { callSearchGoogleScholarTool, googleScholarTools } from "./tools.js";

const server = new Server(
    {
        name: "google-scholar-mcp-server",
        version: "1.0.0",
    },
    {
        capabilities: {
            tools: {},
            logging: {},
        },
    }
);

// List tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
        tools: googleScholarTools,
    };
});

// Call tools
server.setRequestHandler(CallToolRequestSchema, async (request, extra) => {
    const args = request.params.arguments;
    const toolName = request.params.name;
    console.log("Received request for tool with argument:", toolName, args);

    if (!args) {
        throw new Error("arguments undefined");
    }

    if (!toolName) {
        throw new Error("tool name undefined");
    }

    if (toolName === 'search_google_scholar') {
        return await callSearchGoogleScholarTool(args);
    }

    throw new Error("Tool not found");
});

async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Google Scholar MCP Server (stdio) started");
}

main().catch((error) => {
    console.error("Fatal error in main():", error);
    process.exit(1);
});