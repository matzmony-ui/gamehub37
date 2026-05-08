// Back-compat shim. PreGameModal is now the canonical pre-game component —
// see components/PreGameModal.jsx. This file is kept so any existing imports
// of `GameIntro` keep working; new game players should import PreGameModal
// directly.
import PreGameModal from "./PreGameModal.jsx";

export default function GameIntro(props) {
  return <PreGameModal {...props} />;
}
