import { useState } from "react";

const useCredentials = () => {
  const [alias, setAlias] = useState("");
  const [password, setPassword] = useState("");

  return { alias, setAlias, password, setPassword };
};

export default useCredentials;
