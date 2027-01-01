import { moduleSuperType } from "../metadata/package.js";

const structSuffix = "+json";

/** ContentType is a parsed `Content-Type` header */
export interface ContentType {
    /** What the body holds: one struct, a stream of parts, or neither */
    type: "struct" | "stream" | "other";
    /** The media type without parameters and without the `+json` suffix */
    mediaType: string;
    /** Whether the envelope is an error */
    isError: boolean;
    /** The separator between the parts of a stream */
    boundary?: string;
}

/** parseContentType parses a `Content-Type` header; an absent header is `other` */
export function parseContentType(header: string | null | undefined): ContentType {
    const [base = "", ...rawParams] = (header || "").split(";");
    const params: Record<string, string> = {};
    for (const param of rawParams) {
        const eq = param.indexOf("=");
        if (eq !== -1) {
            params[param.slice(0, eq).trim().toLowerCase()] = param.slice(eq + 1).replace(/['"]/g, "").trim();
        }
    }
    const normalized = base.trim().toLowerCase();
    const suffix = normalized.indexOf(structSuffix);
    let type: ContentType["type"] = "other";
    if (normalized === "multipart/mixed") {
        type = "stream";
    } else if (suffix !== -1 && normalized.startsWith(moduleSuperType)) {
        type = "struct";
    }
    return {
        type,
        mediaType: suffix === -1 ? base.trim() : base.trim().slice(0, suffix),
        isError: params["kind"]?.toLowerCase() === "error",
        boundary: params["boundary"],
    };
}
