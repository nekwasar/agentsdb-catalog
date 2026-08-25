declare module "ajv/dist/2020.js" {
  interface AjvError {
    instancePath: string;
    keyword: string;
    message?: string;
  }
  interface AjvValidateFunction {
    (data: unknown): data is object;
    errors?: null | readonly AjvError[];
  }
  interface Ajv2020Options {
    allErrors?: boolean;
    strict?: boolean;
  }
  class Ajv2020 {
    constructor(opts?: Ajv2020Options);
    addSchema(schema: unknown, key?: string): this;
    getSchema(key: string): AjvValidateFunction | undefined;
    compile(schema: unknown): AjvValidateFunction;
  }
  export default Ajv2020;
}

declare module "ajv-formats" {
  import Ajv2020 from "ajv/dist/2020.js";
  function addFormats(ajv: Ajv2020, opts?: unknown): Ajv2020;
  export default addFormats;
}
