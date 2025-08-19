import { Button } from "@mui/material";
import React, { memo, useEffect } from "react";

const CLIENT_ID =
  "74670731361-bmkiklppu2ricrtaamqgrohggamtk0kb.apps.googleusercontent.com";
const SCOPES = "https://www.googleapis.com/auth/drive.file";

function GoogleAuth({ onSignIn }) {
  // useEffect(() => {
  //   const initializeGSI = () => {
  //     window.google.accounts.oauth2.initTokenClient({
  //       client_id: CLIENT_ID,
  //       scope: SCOPES,
  //       callback: (tokenResponse) => {
  //         console.log('Access Token:', tokenResponse.access_token);
  //         onSignIn(tokenResponse.access_token);
  //       },
  //     }).requestAccessToken();
  //   };

  //   const script = document.createElement('script');
  //   script.src = 'https://accounts.google.com/gsi/client';
  //   script.onload = initializeGSI;
  //   document.body.appendChild(script);
  // }, [onSignIn]);

  const onAuthenticate = () => {
    const initializeGSI = () => {
      window.google.accounts.oauth2
        .initTokenClient({
          client_id: CLIENT_ID,
          scope: SCOPES,
          callback: (tokenResponse) => {
            console.log("Access Token:", tokenResponse.access_token);
            onSignIn(tokenResponse.access_token);
          },
        })
        .requestAccessToken();
    };

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.onload = initializeGSI;
    document.body.appendChild(script);
  };

  return (
    <div>
      <Button onClick={onAuthenticate} variant="contained">Authenticate with google</Button>
    </div>
  );
}

export default memo(GoogleAuth);
