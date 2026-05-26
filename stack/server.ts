import "server-only";
import { StackServerApp } from "@stackframe/stack";

export const stackServerApp = new StackServerApp({
  tokenStore: "nextjs-cookie",
});


// server side rendered app that handles authentication and other server side logic for the stack auth system. This app is used in the handler file to process authentication callbacks and set up the user's session accordingly.

// form, react-hook will require a client component but mostly server.ts
