import React, { useState } from 'react';
import GoogleAuth from './GoogleAuth';
import FileUploader from './FileUploader';
import IdleAlert from './components/IdleAlert';

function App() {
  const [accessToken, setAccessToken] = useState(null);

  return (
    <div>
      {/* <IdleAlert /> */}
      <h1>Google Drive CRUD App</h1>
      {!accessToken ? (
        <GoogleAuth onSignIn={setAccessToken} />
      ) : (
        <FileUploader accessToken={accessToken} />
      )}
    </div>
  );
}

export default App;
