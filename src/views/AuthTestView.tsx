import { SignInButton, useAuth } from '@clerk/clerk-react';
import { useState } from 'react';

export default function AuthTestView() {
  const [clerkToken, setClerkToken] = useState<string | null>(null);
  const { userId, sessionId, getToken, isLoaded, isSignedIn } = useAuth();

  const fetchExternalData = async () => {
    const clerkToken = await getToken();
    setClerkToken(clerkToken);

    console.log(clerkToken);
  };

  if (!isLoaded) {
    return <div>Loading...</div>;
  }

  if (!isSignedIn) {
    return <SignInButton />;
  }

  return (
    <div>
      <p>
        Hello, {userId}! Your current active session is {sessionId}. Token: {clerkToken}
      </p>
      <button className="btn bg-primary text-white" onClick={fetchExternalData}>
        Fetch Data
      </button>
    </div>
  );
}
