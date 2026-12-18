import { getExportById } from "../../exports/export-registry.js";
import { buildCatalogExportRows, resolveCsvPreferredColumns } from "../../exports/catalog-export-service.js";

const runCatalogExportItem = async (exportId, ctx) => {
  const def = getExportById(exportId);
  if (!def) {
    throw new Error(`Unknown export: ${exportId}`);
  }

  try {
    const rows = await buildCatalogExportRows(exportId, {
      apiClient: ctx.apiClient,
      itemContext: {
        jobId: ctx.jobId,
        itemId: exportId,
        workerId: ctx.workerId,
      },
    });
    return {
      exportId,
      label: def.label,
      rows,
      rowCount: rows.length,
      preferredColumns: resolveCsvPreferredColumns(def),
      status: "success",
      error: "",
    };
  } catch (error) {
    return {
      exportId,
      label: def.label,
      rows: [],
      rowCount: 0,
      preferredColumns: resolveCsvPreferredColumns(def),
      status: "failed",
      error: error.message || "Catalog export failed.",
    };
  }
};

export { runCatalogExportItem };
