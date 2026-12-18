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

const joinPipe = (values) =>
  values
    .map((value) => String(value ?? "").trim())
    .filter(Boolean)
    .join(" | ");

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

const PHONE_DETAILS_EXPORT_DEFAULT_COLUMNS = [
  "name",
  "id",
  "state",
  "division.name",
  "site.name",
  "phoneBaseSettings.name",
  "hardwareName",
  "webRtcUser",
  "extensions",
  "loggedInUsers",
  "defaultUsers",
  "edgeGroups",
  "stationRecording",
  "macAddress",
  "remoteAddress",
  "lineCount",
];

const buildPhoneDetailsExportBaseColumns = () => [
  { key: "name", header: "Name" },
  { key: "id", header: "ID" },
  { key: "state", header: "State" },
  { key: "division.name", header: "Division" },
  { key: "site.name", header: "Site" },
  { key: "phoneBaseSettings.name", header: "Base Settings" },
  { key: "hardwareName", header: "Hardware Name" },
  { key: "hardwareId", header: "Hardware ID" },
  {
    key: "webRtcUser",
    header: "WebRTC User",
    getValues: (row) => [formatNamedRef(row.webRtcUser)].filter(Boolean),
    toCsv: (row) => formatNamedRef(row.webRtcUser),
  },
  {
    key: "lineCount",
    header: "Line Count",
    getValues: (row) => [String(Array.isArray(row.lines) ? row.lines.length : 0)],
    toCsv: (row) => String(Array.isArray(row.lines) ? row.lines.length : 0),
  },
  {
    key: "extensions",
    header: "Extensions",
    getValues: (row) => [formatLineExtensions(row.lines)].filter(Boolean),
    toCsv: (row) => formatLineExtensions(row.lines),
  },
  {
    key: "loggedInUsers",
    header: "Logged In Users",
    getValues: (row) => [formatLineUserRefs(row.lines, "loggedInUser")].filter(Boolean),
    toCsv: (row) => formatLineUserRefs(row.lines, "loggedInUser"),
  },
  {
    key: "defaultUsers",
    header: "Default Users",
    getValues: (row) => [formatLineUserRefs(row.lines, "defaultForUser")].filter(Boolean),
    toCsv: (row) => formatLineUserRefs(row.lines, "defaultForUser"),
  },
  {
    key: "edgeGroups",
    header: "Edge Groups",
    getValues: (row) => {
      const lines = Array.isArray(row.lines) ? row.lines : [];
      const text = joinPipe(lines.map((line) => formatNamedRef(line?.edgeGroup)).filter(Boolean));
      return text ? [text] : [];
    },
    toCsv: (row) => {
      const lines = Array.isArray(row.lines) ? row.lines : [];
      return joinPipe(lines.map((line) => formatNamedRef(line?.edgeGroup)).filter(Boolean));
    },
  },
  {
    key: "stationRecording",
    header: "Station Recording",
    getValues: (row) => [formatStationRecording(row)],
    renderCell: (row) => (formatStationRecording(row) === "true" ? "✅" : "❌"),
    toCsv: (row) => formatStationRecording(row),
  },
  {
    key: "macAddress",
    header: "MAC Address",
    getValues: (row) => {
      const lines = Array.isArray(row.lines) ? row.lines : [];
      const keys = ["hardware_mac", "hardwareMac", "mac_address", "macAddress"];
      const text = joinPipe(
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
      return text ? [text] : [];
    },
    toCsv: (row) => {
      const lines = Array.isArray(row.lines) ? row.lines : [];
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
    },
  },
  {
    key: "remoteAddress",
    header: "Remote Address",
    getValues: (row) => {
      const lines = Array.isArray(row.lines) ? row.lines : [];
      const keys = ["station remote address", "station_remote_address", "remote_address"];
      const text = joinPipe(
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
      return text ? [text] : [];
    },
    toCsv: (row) => {
      const lines = Array.isArray(row.lines) ? row.lines : [];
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
    },
  },
  { key: "dateCreated", header: "Date Created" },
  { key: "dateModified", header: "Date Modified" },
];

export {
  PHONE_DETAILS_EXPORT_DEFAULT_COLUMNS,
  buildPhoneDetailsExportBaseColumns,
  formatStationRecording,
};