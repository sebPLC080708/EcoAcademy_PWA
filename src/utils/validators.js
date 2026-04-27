import { multipleIncludes } from "./multipleIncludes";

const specialCharacters = [
  "@",
  "#",
  "$",
  "%",
  "^",
  "&",
  "*",
  "_",
  "-",
  "/",
  "|",
  "!",
];
const validators = {
  email: (value) => (!value.includes("@") ? "Debe incluir @" : null),

  school: (value) => (value.trim() === "" ? "Escuela requerida" : null),

  name: (value) => (value.trim() === "" ? "Nombre requerido" : null),

  username: (value) => (value.length < 5 ? "Minimo 5 caracteres" : null),

  password: (value) =>
    value.length < 8 || !multipleIncludes(value, specialCharacters)
      ? "La contraseña no puede tener menos de 8 caracteres y debe contener un caracter especial"
      : null,

  role: (value) =>
    !(value === "alumno" || value === "docente")
      ? "Solo existen 2 roles"
      : null,

  lessonTitle: (value) =>
    value.length < 8 || multipleIncludes(value, specialCharacters)
      ? "El titulo no puede tener menos de 8 caracteres y no debe contener caracteres especiales"
      : null,

  //Refers to course hours
  hours: (value) =>
    value < 0 || value > 100
      ? "Un curso no puede durar menos de 1 hora o mas de 100 horas"
      : null,
};

export default validators;
