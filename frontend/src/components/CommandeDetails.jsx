function CommandeDetails({showHeader = true, service}) {
    return (
            <>
                {showHeader && (
                  <thead className="bg-cream/50">
                    <tr>
                      <th
                        className="text-left py-3 px-4 font-semibold text-violet-deep text-sm"
                      >
                        Service
                      </th>
                      <th
                        className="text-left py-3 px-4 font-semibold text-violet-deep text-sm"
                      >
                        Quantité
                      </th>

                      <th
                        className="text-left py-3 px-4 font-semibold text-violet-deep text-sm"
                      >
                        Status
                      </th>                      
                      <th
                        className="text-left py-3 px-4 font-semibold text-violet-deep text-sm"
                      >
                        Total
                      </th>

                    </tr>
                  </thead>)}
                  <tbody id="invoice-items">
                    <tr className="border-b border-primary/5">
                      <td className="py-3 px-4">
                        <input
                          readOnly
                          type="text"
                          value={service.name}
                          className="w-full border-none bg-transparent focus:outline-none text-sm font-medium text-navy"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <input
                          readOnly
                          type="number"
                          value={service.quantity}
                          min="1"
                          className="w-20 px-2 py-1 border border-primary/20 rounded text-sm text-center focus:outline-none focus:ring-2 focus:ring-primary/20"
                        />
                      </td>

                      <td className="py-3 px-4">
                        <input
                          readOnly
                          type="text"
                          value={service.status}
                          className="w-full border-none bg-transparent focus:outline-none text-sm font-medium text-navy"
                        />
                      </td>                      
                      <td className="py-3 px-4">
                        <span className="font-medium text-navy text-sm"
                          >DH {service.price}
                        </span>
                      </td>

                    </tr>
                  </tbody>
                </>
    );
}
export default CommandeDetails;