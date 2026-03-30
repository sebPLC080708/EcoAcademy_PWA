const validators = {
  email: (value) => (!value.includes("@") ? "Debe incluir @" : null),

  school: (value) => (value.trim() === "" ? "Escuela requerida" : null),

  name: (value) => (value.trim() === "" ? "Nombre requerido" : null),

  username: (value) => (value.length < 5 ? "Minimo 5 caracteres" : null),
};

export default validators;
