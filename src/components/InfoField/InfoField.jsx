import "./InfoField.css";

function InfoField({
  label,
  inputType,
  name,
  id,
  value,
  onBlur,
  error,
  onChange,
  ref,
  disabled,
  min,
  max,
}) {
  return (
    <div className="field-container">
      <label htmlFor={id}>{label}</label>
      <input
        type={inputType}
        name={name}
        id={id}
        value={value}
        onBlur={onBlur}
        required={true}
        onChange={onChange}
        ref={ref ? ref : null}
        disabled={disabled ? disabled : false}
        min={min ? min : null}
        max={max ? max : null}
      />
      {error && <p className="error">{error}</p>}
    </div>
  );
}

export default InfoField;
