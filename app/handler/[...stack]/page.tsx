import { StackHandler } from "@stackframe/stack";
import { stackServerApp } from "@/stack/server";

export default function Handler() {
  return <StackHandler fullPage app={stackServerApp} />;
}


// with stack auth, they set up a bunch of routes for us, like the sign in route, the sign out route, the callback route, and a few others. We can use these routes to handle authentication in our app. For example, we can use the sign in route to allow users to sign in with their Stack account, and we can use the sign out route to allow users to sign out of their account. We can also use the callback route to handle the callback from the Stack authentication flow.

// handler here is a special file in Next.js that allows us to handle all routes that match the pattern /handler/*, where * can be any path. This is useful for handling authentication callbacks, as we can use this handler to process the callback from the Stack authentication flow and set up the user's session accordingly.