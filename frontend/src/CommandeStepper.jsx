import { Outlet } from "react-router-dom";
import { CommandeProvider } from './context/CommandeContext'

export default function CommandeStepper() {
  return (
    <CommandeProvider>
      <Outlet />
    </CommandeProvider>
  );
}
