import { BackendApi } from "@/shared/infrastructure/backend-api.js";
import { BaseEndpoint } from "@/shared/infrastructure/base-endpoint.js";

export class CustomersApi extends BackendApi {
    #customersEndpoint;

    constructor() {
        super();
        this.#customersEndpoint = new BaseEndpoint(this, "/customers");
    }

    getCustomers() {
        return this.#customersEndpoint.getAll();
    }

    createCustomer(resource) {
        return this.#customersEndpoint.create(resource);
    }
}