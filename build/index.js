"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mcp_js_1 = require("@modelcontextprotocol/sdk/server/mcp.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const zod_1 = require("zod");
// Initialize MCP Server
const server = new mcp_js_1.McpServer({
    name: "developer-tools",
    version: "1.0.0",
});
// Tool 1: Calculator
server.registerTool("calculate", {
    title: "Calculator",
    description: "Performs addition, subtraction, multiplication and division.",
    inputSchema: {
        num1: zod_1.z.number().describe("First number"),
        num2: zod_1.z.number().describe("Second number"),
        operation: zod_1.z
            .enum(["add", "subtract", "multiply", "divide"])
            .describe("Mathematical operation"),
    },
}, async ({ num1, num2, operation }) => {
    let result;
    switch (operation) {
        case "add":
            result = num1 + num2;
            break;
        case "subtract":
            result = num1 - num2;
            break;
        case "multiply":
            result = num1 * num2;
            break;
        case "divide":
            if (num2 === 0) {
                return {
                    isError: true,
                    content: [
                        {
                            type: "text",
                            text: "Division by zero is not allowed.",
                        },
                    ],
                };
            }
            result = num1 / num2;
            break;
    }
    return {
        content: [
            {
                type: "text",
                text: JSON.stringify({
                    num1,
                    num2,
                    operation,
                    result,
                }),
            },
        ],
    };
});
// Tool 2: Get Current Date and Time
server.registerTool("get_current_date", {
    title: "Get Current Date",
    description: "Returns the current date, time, day and timezone.",
    inputSchema: {},
}, async (_args) => {
    const now = new Date();
    const result = {
        date: now.toLocaleDateString("en-CA"),
        day: now.toLocaleDateString("en-US", {
            weekday: "long",
        }),
        time: now.toLocaleTimeString("en-US"),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    };
    return {
        content: [
            {
                type: "text",
                text: JSON.stringify(result, null, 2),
            },
        ],
    };
});
// Start MCP Server
async function main() {
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
    console.error("Developer Tools MCP Server started successfully.");
}
main().catch((error) => {
    console.error("Failed to start MCP Server:", error);
    process.exitCode = 1;
});
//# sourceMappingURL=index.js.map