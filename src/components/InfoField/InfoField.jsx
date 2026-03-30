import "./InfoField.css";

function InfoField({ label, inputType, name, id, value, onChange, error }) {
  return (
    <div className="field-container">
      <label htmlFor={id}>{label}</label>
      <input
        type={inputType}
        name={name}
        id={id}
        value={value}
        onChange={onChange}
        required={true}
      />
      {error && <p className="error">{error}</p>}
    </div>
  );
}

export default InfoField;
