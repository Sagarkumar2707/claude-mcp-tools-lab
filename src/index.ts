
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// Initialize MCP Server
const server = new McpServer({
    name: "developer-tools",
    version: "1.0.0",
});

// Tool 1: Calculator
server.registerTool(
    "calculate",
    {
        title: "Calculator",
        description:
            "Performs addition, subtraction, multiplication and division.",
        inputSchema: {
            num1: z.number().describe("First number"),
            num2: z.number().describe("Second number"),
            operation: z
                .enum(["add", "subtract", "multiply", "divide"])
                .describe("Mathematical operation"),
        },
    },
    async ({ num1, num2, operation }) => {
        let result: number;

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
                                type: "text" as const,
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
                    type: "text" as const,
                    text: JSON.stringify({
                        num1,
                        num2,
                        operation,
                        result,
                    }),
                },
            ],
        };
    }
);

// Tool 2: Get Current Date and Time
server.registerTool(
    "get_current_date",
    {
        title: "Get Current Date",
        description:
            "Returns the current date, time, day and timezone.",
        inputSchema: {},
    },
    async (_args) => {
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
                    type: "text" as const,
                    text: JSON.stringify(result, null, 2),
                },
            ],
        };
    }
);

// Start MCP Server
async function main() {
    const transport = new StdioServerTransport();

    await server.connect(transport);

    console.error("Developer Tools MCP Server started successfully.");
}

main().catch((error: unknown) => {
    console.error("Failed to start MCP Server:", error);
    process.exitCode = 1;
});
