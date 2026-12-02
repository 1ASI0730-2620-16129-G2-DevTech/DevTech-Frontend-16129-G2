import {Customer} from "../domain/model/customer.js";

/**
 * Maps customer API resources (plain JSON) to and from Customer entities.
 */
export class CustomerAssembler {
    static toEntityFromResource(resource) {
        return new Customer({
            id: resource.id,
            fullName: [resource.firstName, resource.lastName].join(" "),
            phone: resource.phoneNumber,
            documentType: resource.documentType,
            documentNumber: resource.documentNumber,
            address: [
                resource.street,
                resource.number,
                resource.city,
                resource.postalCode,
                resource.country
            ].filter(Boolean).join(", ")
        });
    }

    static toEntitiesFromResponse(response) {
        return response.data.map((resource) => this.toEntityFromResource(resource));
    }

    static toResourceFromEntity(customer) {
        return {
            id: customer.id,
            fullName: customer.fullName,
            phone: customer.phone,
            documentType: customer.documentType,
            documentNumber: customer.documentNumber,
            address: customer.address,
        };
    }
}
