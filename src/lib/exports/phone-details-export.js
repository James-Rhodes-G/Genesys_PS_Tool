/** GC Helper Phone Details alignment (documentation / batch CSV). */
const PHONE_DETAILS_PREFERRED_COLUMNS = [
  "name",
  "id",
  "state",
  "division",
  "site",
  "siteId",
  "phoneBaseSettings",
  "phoneBaseSettingsId",
  "hardwareName",
  "hardwareId",
  "webRtcUser",
  "webRtcUserId",
  "lineCount",
  "lineNames",
  "extensions",
  "loggedInUsers",
  "defaultUsers",
  "edgeGroups",
  "lineBaseSettings",
  "stationRecording",
  "macAddress",
  "remoteAddress",
  "phoneProperties",
  "lineProperties",
  "dateCreated",
  "dateModified",
];

const joinPipe = (values) =>
  values
    .map((value) => String(value ?? "").trim())
    .filter(Boolean)
    .join(" | ");

const formatNamedRef = (ref) => {
  if (!ref || typeof ref !== "object") {
    return "";
  }
  if (ref.name && ref.id) {
    return `${ref.name} (${ref.id})`;
  }
  return ref.name || ref.id || "";
};

const getPropertyInstance = (properties, key) => {
  const entry = properties?.[key];
  if (!entry?.value) {
    return "";
  }
  const raw = entry.value.instance ?? entry.value.default;
  return raw == null || raw === "" ? "" : String(raw);
};

const formatPropertiesSummary = (properties) => {
  if (!properties || typeof properties !== "object") {
    return "";
  }

  return Object.entries(properties)
    .map(([key, entry]) => {
      const value = getPropertyInstance(properties, key);
      if (!value) {
        return "";
      }
      return `${key}=${value}`;
    })
    .filter(Boolean)
    .join(" | ");
};

const isStationRecordingEnabled = (line) => {
  const enabled = line?.properties?.station_recording_enabled;
  if (!enabled?.value) {
    return false;
  }
  const instance = enabled.value.instance ?? enabled.value.default;
  return instance != null && instance !== "" && instance !== false && instance !== "false";
};

const formatStationRecording = (phone) => {
  const lines = Array.isArray(phone?.lines) ? phone.lines : [];
  if (lines.length === 0) {
    return "false";
  }
  const flags = lines.map((line) => (isStationRecordingEnabled(line) ? "true" : "false"));
  const unique = [...new Set(flags)];
  return unique.length === 1 ? unique[0] : joinPipe(flags);
};

const formatLineExtensions = (lines) => {
  if (!Array.isArray(lines) || lines.length === 0) {
    return "";
  }

  const perLine = lines.map((line) => {
    const extensions = Array.isArray(line?.extensions) ? line.extensions : [];
    const addresses = extensions
      .map((ext) => ext?.address || ext?.name || ext?.id || "")
      .filter(Boolean);
    return addresses.length ? addresses.join(", ") : "";
  });

  return joinPipe(perLine.filter(Boolean));
};

const formatLineUserRefs = (lines, field) => {
  if (!Array.isArray(lines) || lines.length === 0) {
    return "";
  }

  return joinPipe(
    lines.map((line) => {
      const user = line?.[field];
      if (!user) {
        return "";
      }
      return formatNamedRef(user);
    })
  );
};

const formatEdgeGroups = (lines) => {
  if (!Array.isArray(lines) || lines.length === 0) {
    return "";
  }

  return joinPipe(lines.map((line) => formatNamedRef(line?.edgeGroup)).filter(Boolean));
};

const formatLineBaseSettings = (lines) => {
  if (!Array.isArray(lines) || lines.length === 0) {
    return "";
  }

  return joinPipe(
    lines.map((line) => formatNamedRef(line?.lineBaseSettings)).filter(Boolean)
  );
};

const formatLineNames = (lines) => {
  if (!Array.isArray(lines) || lines.length === 0) {
    return "";
  }

  return joinPipe(lines.map((line) => line?.name || line?.id || "").filter(Boolean));
};

const formatMacAddresses = (lines) => {
  if (!Array.isArray(lines) || lines.length === 0) {
    return "";
  }

  const keys = ["hardware_mac", "hardwareMac", "mac_address", "macAddress"];
  return joinPipe(
    lines
      .map((line) => {
        const props = line?.properties || {};
        for (const key of keys) {
          const value = getPropertyInstance(props, key);
          if (value) {
            return value;
          }
        }
        return "";
      })
      .filter(Boolean)
  );
};

const formatRemoteAddresses = (lines) => {
  if (!Array.isArray(lines) || lines.length === 0) {
    return "";
  }

  const keys = ["station remote address", "station_remote_address", "remote_address"];
  return joinPipe(
    lines
      .map((line) => {
        const props = line?.properties || {};
        for (const key of keys) {
          const value = getPropertyInstance(props, key);
          if (value) {
            return value;
          }
        }
        return "";
      })
      .filter(Boolean)
  );
};

const formatLinePropertiesSummary = (lines) => {
  if (!Array.isArray(lines) || lines.length === 0) {
    return "";
  }

  return joinPipe(
    lines
      .map((line) => {
        const summary = formatPropertiesSummary(line?.properties);
        return summary ? `${line?.name || line?.id || "line"}: ${summary}` : "";
      })
      .filter(Boolean)
  );
};

const mapPhoneToDetailRow = (phone) => {
  if (!phone || typeof phone !== "object") {
    return {};
  }

  const lines = Array.isArray(phone.lines) ? phone.lines : [];

  return {
    name: phone.name || "",
    id: phone.id || "",
    state: phone.state || "",
    division: formatNamedRef(phone.division),
    site: phone.site?.name || phone.site?.id || "",
    siteId: phone.site?.id || "",
    phoneBaseSettings: phone.phoneBaseSettings?.name || phone.phoneBaseSettings?.id || "",
    phoneBaseSettingsId: phone.phoneBaseSettings?.id || "",
    hardwareName: phone.hardwareName || "",
    hardwareId: phone.hardwareId || "",
    webRtcUser: phone.webRtcUser?.name || "",
    webRtcUserId: phone.webRtcUser?.id || "",
    lineCount: lines.length ? String(lines.length) : "0",
    lineNames: formatLineNames(lines),
    extensions: formatLineExtensions(lines),
    loggedInUsers: formatLineUserRefs(lines, "loggedInUser"),
    defaultUsers: formatLineUserRefs(lines, "defaultForUser"),
    edgeGroups: formatEdgeGroups(lines),
    lineBaseSettings: formatLineBaseSettings(lines),
    stationRecording: formatStationRecording(phone),
    macAddress: formatMacAddresses(lines),
    remoteAddress: formatRemoteAddresses(lines),
    phoneProperties: formatPropertiesSummary(phone.properties),
    lineProperties: formatLinePropertiesSummary(lines),
    dateCreated: phone.dateCreated || "",
    dateModified: phone.dateModified || "",
  };
};

const mapPhonesToDetailRows = (phones) =>
  (Array.isArray(phones) ? phones : []).map((phone) => mapPhoneToDetailRow(phone));

export {
  PHONE_DETAILS_PREFERRED_COLUMNS,
  mapPhoneToDetailRow,
  mapPhonesToDetailRows,
  formatStationRecording,
  isStationRecordingEnabled,
  formatLineExtensions,
  formatNamedRef,
};