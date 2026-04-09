import { useState } from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';

export default function CreatePresentation({ onClose }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [errorMessage, setErrorMessage] = useState('');


  const submitCreatePresentation = (e) => {
    e.preventDefault();
    if (name === "") {
      setErrorMessage("Cannot have empty name.");
      return;
    }
    if (description === "") {
      setErrorMessage("Cannot have empty description.");
      return;
    }
    // submitLogin(loginBody)
  }

  return (
    <div id="create-presentation-container">
      <form id="create-presentation-form" onSubmit={submitCreatePresentation}>
        <div id="close-create-presentation">
          <button onClick={onClose}>
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>
        <h2>Create New Presentation</h2>
        {errorMessage !== "" && <p className="error-text">{errorMessage}</p>}
        <p>Name</p>
        <input type="text" id="create-presentation-name" placeholder="My Presentation" onChange={e => setName(e.target.value)} ></input>

        <p>Description</p>
        <input type="text" id="create-presentation-description" placeholder="..." onChange={e => setDescription(e.target.value)}></input>

        <button id="create-presentation-submit" className='form-submit'>Submit</button>
      </form>
    </div>
  );
}