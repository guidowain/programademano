import { v2 as cloudinary } from "cloudinary";

export const PROGRAMAS_BASE_FOLDER = "programa-de-mano";
const PROGRAM_METADATA_PUBLIC_ID = "programa-de-mano-metadata";

export type ProgramPage = {
  assetId: string;
  publicId: string;
  url: string;
  optimizedUrl: string;
  width: number;
  height: number;
  order: number;
  format: string;
};

export type ProgramSummary = {
  name: string;
  slug: string;
  ticketUrl: string;
  pageCount: number;
  coverUrl: string | null;
  updatedAt: string | null;
  source: "cloudinary" | "static";
  placeholder?: boolean;
};

const CLOUDINARY_UPLOAD_MARKER = "/upload/";
const PROGRAM_PAGE_WIDTH = 1080;

export type ProgramDetails = {
  name: string;
  slug: string;
  ticketUrl: string;
  pages: ProgramPage[];
  source?: "cloudinary" | "static";
  placeholder?: boolean;
};

const STATIC_PROGRAMS: Record<string, ProgramDetails> = {
  alejandra: {
    name: "Alejandra",
    slug: "alejandra",
    ticketUrl: "https://linktr.ee/rechimuzziok",
    source: "static",
    pages: [
      createStaticProgramPage("alejandra", 1, 1080, 1920),
      createStaticProgramPage("alejandra", 2, 1081, 2562),
    ],
  },
  charlie: {
    name: "Charlie y la fábrica de chocolate",
    slug: "charlie",
    ticketUrl: "https://tuentrada.com/charlie-ylfdc-tgr",
    source: "static",
    pages: [
      createStaticProgramPage("charlie", 1, 1080, 1920),
      createStaticProgramPage("charlie", 2, 1080, 1507),
      createStaticProgramPage("charlie", 3, 1080, 3761),
      createStaticProgramPage("charlie", 4, 1080, 6081),
      createStaticProgramPage("charlie", 5, 1080, 7936),
      createStaticProgramPage("charlie", 6, 1081, 3510),
      createStaticProgramPage("charlie", 7, 1080, 4836),
      createStaticProgramPage("charlie", 8, 1080, 1200),
      createStaticProgramPage("charlie", 9, 1080, 1485),
      createStaticProgramPage("charlie", 10, 1080, 1559),
      createStaticProgramPage("charlie", 11, 1080, 1774),
    ],
  },
  lacenadelostontos: {
    name: "La cena de los tontos",
    slug: "lacenadelostontos",
    ticketUrl: "https://www.plateanet.com/obra/33879?obra=LA%20CENA%20DE%20LOS%20TONTOS%20.&paso=inicio",
    source: "static",
    pages: [
      createStaticProgramPage("lacenadelostontos", 1, 1080, 1920),
      createStaticProgramPage("lacenadelostontos", 2, 1080, 3039),
      createStaticProgramPage("lacenadelostontos", 3, 1080, 5402),
      createStaticProgramPage("lacenadelostontos", 4, 1080, 1920),
      createStaticProgramPage("lacenadelostontos", 5, 1080, 1920),
      createStaticProgramPage("lacenadelostontos", 6, 1080, 990),
      createStaticProgramPage("lacenadelostontos", 7, 1080, 3594),
      createStaticProgramPage("lacenadelostontos", 8, 1080, 1920),
      createStaticProgramPage("lacenadelostontos", 9, 1080, 1920),
      createStaticProgramPage("lacenadelostontos", 10, 1080, 1920),
      createStaticProgramPage("lacenadelostontos", 11, 1080, 1920),
      createStaticProgramPage("lacenadelostontos", 12, 1080, 1920),
      createStaticProgramPage("lacenadelostontos", 13, 1080, 1920),
      createStaticProgramPage("lacenadelostontos", 14, 1080, 1920),
    ],
  },
  lallamada: {
    name: "La llamada",
    slug: "lallamada",
    ticketUrl: "https://www.entradauno.com/landing/la-llamada-astros?idEspectaculoCartel=17248&cHashValidacion=3605cf2644e6e7ee23fff7635cc236153c6fea6e",
    source: "static",
    pages: [
      createStaticProgramPage("lallamada", 1, 1080, 1920),
      createStaticProgramPage("lallamada", 2, 1080, 4911),
    ],
  },
  miamigayyo: {
    name: "Mi amiga y yo",
    slug: "miamigayyo",
    ticketUrl: "https://www.plateanet.com/obra/30531?obra=MI%20AMIGA%20Y%20YO&paso=inicio",
    source: "static",
    pages: [
      createStaticProgramPage("miamigayyo", 1, 1080, 1920),
      createStaticProgramPage("miamigayyo", 2, 1080, 3105),
    ],
  },
  odesur: {
    name: "ODESUR",
    slug: "odesur",
    ticketUrl: "",
    source: "static",
    pages: [
      createStaticProgramPage("odesur", 1, 1080, 1920),
      createStaticProgramPage("odesur", 2, 1080, 1920),
      createStaticProgramPage("odesur", 3, 1080, 4657),
      createStaticProgramPage("odesur", 4, 1080, 3299),
      createStaticProgramPage("odesur", 5, 1080, 3647),
      createStaticProgramPage("odesur", 6, 1080, 3647),
      createStaticProgramPage("odesur", 7, 1080, 1920),
    ],
  },
};

type ProgramMetadata = {
  name: string;
  slug: string;
  ticketUrl: string;
};

type CloudinaryResource = {
  asset_id: string;
  public_id: string;
  secure_url: string;
  asset_folder?: string;
  filename?: string;
  width?: number;
  height?: number;
  format?: string;
  created_at?: string;
  context?: {
    custom?: Record<string, string>;
    [key: string]: unknown;
  };
};

let configured = false;

export class MissingCloudinaryConfigError extends Error {
  constructor() {
    super("Missing Cloudinary configuration");
    this.name = "MissingCloudinaryConfigError";
  }
}

export class StaticProgramMutationError extends Error {
  constructor() {
    super("Este programa está alojado en GitHub. Para cambiar sus imágenes hay que actualizar el repo.");
    this.name = "StaticProgramMutationError";
  }
}

export function configureCloudinary() {
  if (configured) return;

  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    throw new MissingCloudinaryConfigError();
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  configured = true;
}

export function getCloudinary() {
  configureCloudinary();
  return cloudinary;
}

export function isValidProgramSlug(slug: string) {
  return /^[a-z0-9-]+$/.test(slug);
}

export function getProgramFolder(slug: string) {
  return `${PROGRAMAS_BASE_FOLDER}/${slug}`;
}

export async function listPrograms(): Promise<ProgramSummary[]> {
  const summariesBySlug = new Map(
    Object.values(STATIC_PROGRAMS).map((program) => [program.slug, getStaticProgramSummary(program)]),
  );

  try {
    const api = getCloudinary().api;
    const metadata = await getProgramMetadata();
    const metadataBySlug = new Map(metadata.map((program) => [program.slug, program]));

    metadata.forEach((programMetadata) => {
      const staticProgram = STATIC_PROGRAMS[programMetadata.slug];
      if (!staticProgram) return;

      summariesBySlug.set(
        staticProgram.slug,
        getStaticProgramSummary(applyStaticProgramMetadata(staticProgram, programMetadata)),
      );
    });

    const folders = await api.sub_folders(PROGRAMAS_BASE_FOLDER);
    const cloudinarySummaries = await Promise.all(
      (folders.folders || []).map(async (folder: { name: string }) => {
        const staticProgram = STATIC_PROGRAMS[folder.name];
        if (staticProgram) {
          return getStaticProgramSummary(
            applyStaticProgramMetadata(staticProgram, metadataBySlug.get(folder.name)),
          );
        }

        const pages = await listProgramPages(folder.name);
        const programMetadata = metadataBySlug.get(folder.name);

        return {
          name: programMetadata?.name || formatSlugName(folder.name),
          slug: folder.name,
          ticketUrl: programMetadata?.ticketUrl || "",
          pageCount: pages.length,
          coverUrl: pages[0]?.optimizedUrl ?? null,
          updatedAt: null,
          source: "cloudinary" as const,
        };
      }),
    );

    cloudinarySummaries.forEach((summary) => summariesBySlug.set(summary.slug, summary));
  } catch (error: unknown) {
    if (!isCloudinaryNotFound(error) && !(error instanceof MissingCloudinaryConfigError)) {
      throw error;
    }
  }

  return [...summariesBySlug.values()].sort((first, second) => first.slug.localeCompare(second.slug));
}

export async function createProgram(slug: string, name: string, ticketUrl = "") {
  await createProgramFolder(slug);
  await upsertProgramMetadata({
    slug,
    name: normalizeProgramName(name, slug),
    ticketUrl: normalizeTicketUrl(ticketUrl),
  });
}

export async function updateProgram(currentSlug: string, input: { name: string; slug: string; ticketUrl: string }) {
  const nextSlug = input.slug.trim().toLowerCase();

  if (!isValidProgramSlug(currentSlug) || !isValidProgramSlug(nextSlug)) {
    throw new Error("Invalid slug");
  }

  const staticProgram = STATIC_PROGRAMS[currentSlug];
  if (staticProgram) {
    if (
      nextSlug !== currentSlug ||
      normalizeProgramName(input.name, currentSlug) !== staticProgram.name
    ) {
      throw new StaticProgramMutationError();
    }

    await upsertProgramMetadata({
      slug: currentSlug,
      name: staticProgram.name,
      ticketUrl: normalizeTicketUrl(input.ticketUrl),
    });

    return getProgramDetails(currentSlug);
  }

  if (currentSlug !== nextSlug) {
    await getCloudinary().api.rename_folder(getProgramFolder(currentSlug), getProgramFolder(nextSlug));
  }

  await upsertProgramMetadata({
    slug: nextSlug,
    name: normalizeProgramName(input.name, nextSlug),
    ticketUrl: normalizeTicketUrl(input.ticketUrl),
  }, currentSlug);

  return getProgramDetails(nextSlug);
}

export async function createProgramFolder(slug: string) {
  if (!isValidProgramSlug(slug)) {
    throw new Error("Invalid slug");
  }

  try {
    await getCloudinary().api.create_folder(getProgramFolder(slug));
  } catch (error: unknown) {
    if (!isCloudinaryAlreadyExists(error)) throw error;
  }
}

export async function getProgramDetails(slug: string): Promise<ProgramDetails> {
  const staticProgram = STATIC_PROGRAMS[slug];
  if (staticProgram) {
    const metadata = await getProgramMetadata();
    return applyStaticProgramMetadata(
      staticProgram,
      metadata.find((program) => program.slug === slug),
    );
  }

  const pages = await listProgramPages(slug);
  const metadata = await getProgramMetadata();
  const programMetadata = metadata.find((program) => program.slug === slug);

  return {
    name: programMetadata?.name || formatSlugName(slug),
    slug,
    ticketUrl: programMetadata?.ticketUrl || "",
    source: "cloudinary",
    pages,
  };
}

export async function listProgramPages(slug: string): Promise<ProgramPage[]> {
  const staticProgram = STATIC_PROGRAMS[slug];
  if (staticProgram) return staticProgram.pages;

  if (!isValidProgramSlug(slug)) return [];

  const folder = getProgramFolder(slug);
  const resources = await searchProgramFolder(folder);

  return resources
    .map((resource, index) => ({
      assetId: resource.asset_id,
      publicId: resource.public_id,
      url: resource.secure_url,
      optimizedUrl: getOptimizedCloudinaryImageUrl(resource.secure_url, PROGRAM_PAGE_WIDTH),
      width: resource.width ?? 1080,
      height: resource.height ?? 1920,
      order: getResourceOrder(resource, index),
      format: resource.format ?? "image",
    }))
    .sort((first, second) => first.order - second.order || first.publicId.localeCompare(second.publicId));
}

export async function uploadProgramPages(slug: string, files: File[]) {
  ensureCloudinaryBackedProgram(slug);

  if (!isValidProgramSlug(slug)) {
    throw new Error("Invalid slug");
  }

  await createProgramFolder(slug);

  const existingPages = await listProgramPages(slug);
  const maxOrder = existingPages.reduce((order, page) => Math.max(order, page.order), 0);
  const uploaded: ProgramPage[] = [];
  const sortedFiles = [...files].sort(compareFilesByPageOrder);

  for (let index = 0; index < sortedFiles.length; index += 1) {
    const order = maxOrder + index + 1;
    const file = sortedFiles[index];
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await uploadBuffer(buffer, slug, order, file.name);

    uploaded.push({
      assetId: result.asset_id,
      publicId: result.public_id,
      url: result.secure_url,
      optimizedUrl: getOptimizedCloudinaryImageUrl(result.secure_url, PROGRAM_PAGE_WIDTH),
      width: result.width,
      height: result.height,
      order,
      format: result.format,
    });
  }

  return uploaded;
}

export async function reorderProgramPages(slug: string, assetIds: string[]) {
  ensureCloudinaryBackedProgram(slug);

  const pages = await listProgramPages(slug);
  const pagesByAssetId = new Map(pages.map((page) => [page.assetId, page]));

  if (
    assetIds.length !== pages.length ||
    assetIds.some((assetId) => !pagesByAssetId.has(assetId))
  ) {
    throw new Error("Invalid page order");
  }

  await Promise.all(
    assetIds.map((assetId, index) => {
      const page = pagesByAssetId.get(assetId)!;
      return getCloudinary().api.update(page.publicId, {
        resource_type: "image",
        context: { order: String(index + 1), slug },
        invalidate: true,
      });
    }),
  );

  return listProgramPages(slug);
}

export async function deleteProgramPage(slug: string, assetId: string) {
  ensureCloudinaryBackedProgram(slug);

  const pages = await listProgramPages(slug);
  const page = pages.find((item) => item.assetId === assetId);

  if (!page) {
    throw new Error("Page not found");
  }

  await getCloudinary().uploader.destroy(page.publicId, {
    resource_type: "image",
    invalidate: true,
  });
}

export async function deleteProgram(slug: string) {
  ensureCloudinaryBackedProgram(slug);

  if (!isValidProgramSlug(slug)) {
    throw new Error("Invalid slug");
  }

  const folder = getProgramFolder(slug);
  const api = getCloudinary().api;
  const pages = await listProgramPages(slug);

  await Promise.all(
    pages.map((page) =>
      getCloudinary().uploader.destroy(page.publicId, {
        resource_type: "image",
        invalidate: true,
      }),
    ),
  );

  try {
    await api.delete_folder(folder);
  } catch (error: unknown) {
    if (!isCloudinaryNotFound(error)) throw error;
  }

  await removeProgramMetadata(slug);
}

function ensureCloudinaryBackedProgram(slug: string) {
  if (STATIC_PROGRAMS[slug]) {
    throw new StaticProgramMutationError();
  }
}

function getStaticProgramSummary(program: ProgramDetails): ProgramSummary {
  return {
    name: program.name,
    slug: program.slug,
    ticketUrl: program.ticketUrl,
    pageCount: program.pages.length,
    coverUrl: program.pages[0]?.optimizedUrl ?? null,
    updatedAt: null,
    source: "static",
    placeholder: Boolean(program.placeholder && program.pages.length === 0),
  };
}

function applyStaticProgramMetadata(
  program: ProgramDetails,
  metadata?: ProgramMetadata,
): ProgramDetails {
  if (!metadata) return program;

  return {
    ...program,
    ticketUrl: metadata.ticketUrl,
  };
}

async function getProgramMetadata(): Promise<ProgramMetadata[]> {
  try {
    const resource = await getCloudinary().api.resource(PROGRAM_METADATA_PUBLIC_ID, {
      resource_type: "raw",
    });
    const response = await fetch(resource.secure_url, { cache: "no-store" });

    if (!response.ok) return [];

    const data = await response.json();
    return normalizeProgramMetadata(data);
  } catch (error: unknown) {
    if (isCloudinaryNotFound(error)) return [];
    return [];
  }
}

async function saveProgramMetadata(metadata: ProgramMetadata[]) {
  const dataUri = `data:application/json;base64,${Buffer.from(
    JSON.stringify(normalizeProgramMetadata(metadata), null, 2),
    "utf-8",
  ).toString("base64")}`;

  await getCloudinary().uploader.upload(dataUri, {
    public_id: PROGRAM_METADATA_PUBLIC_ID,
    resource_type: "raw",
    overwrite: true,
    invalidate: true,
  });
}

async function upsertProgramMetadata(program: ProgramMetadata, previousSlug = program.slug) {
  const metadata = await getProgramMetadata();
  const nextMetadata = metadata.filter((item) => item.slug !== previousSlug && item.slug !== program.slug);

  nextMetadata.push(program);
  await saveProgramMetadata(nextMetadata);
}

async function removeProgramMetadata(slug: string) {
  const metadata = await getProgramMetadata();
  await saveProgramMetadata(metadata.filter((program) => program.slug !== slug));
}

function uploadBuffer(buffer: Buffer, slug: string, order: number, fileName: string) {
  const folder = getProgramFolder(slug);
  const publicId = `${String(order).padStart(3, "0")}_${slug}_${getSafeFileStem(fileName)}`;

  return new Promise<CloudinaryResource & { width: number; height: number; format: string }>((resolve, reject) => {
    const stream = getCloudinary().uploader.upload_stream(
      {
        asset_folder: folder,
        public_id: publicId,
        resource_type: "image",
        overwrite: true,
        unique_filename: false,
        context: { order: String(order), slug },
      },
      (error, result) => {
        if (error || !result) {
          reject(error || new Error("Cloudinary upload failed"));
          return;
        }

        resolve(result as unknown as CloudinaryResource & { width: number; height: number; format: string });
      },
    );

    stream.end(buffer);
  });
}

function createStaticProgramPage(slug: string, order: number, width: number, height: number): ProgramPage {
  const url = `/programas/${slug}/${order}.webp`;

  return {
    assetId: `${slug}-${String(order).padStart(3, "0")}`,
    publicId: `static/${slug}/${order}`,
    url,
    optimizedUrl: url,
    width,
    height,
    order,
    format: "webp",
  };
}

export function getOptimizedCloudinaryImageUrl(url: string, width = PROGRAM_PAGE_WIDTH) {
  if (!url.includes("res.cloudinary.com") || !url.includes(CLOUDINARY_UPLOAD_MARKER)) return url;

  const markerIndex = url.indexOf(CLOUDINARY_UPLOAD_MARKER);
  const uploadEndIndex = markerIndex + CLOUDINARY_UPLOAD_MARKER.length;
  const rest = url.slice(uploadEndIndex);
  const firstSegment = rest.split("/")[0] || "";

  if (firstSegment.includes(",") || firstSegment.startsWith("f_") || firstSegment.startsWith("q_") || firstSegment.startsWith("c_")) {
    return url;
  }

  return `${url.slice(0, uploadEndIndex)}f_auto,q_auto:good,c_limit,w_${Math.round(width)}/${rest}`;
}

function getResourceOrder(resource: CloudinaryResource, fallbackIndex: number) {
  const context = getResourceContext(resource);
  const order = Number(context.order);

  if (Number.isFinite(order) && order > 0) return order;

  const name = resource.filename || getPublicIdBasename(resource.public_id);
  const match = name.match(/^0*(\d+)(?:[_-].*)?$/);
  if (match) return Number(match[1]);

  return fallbackIndex + 1;
}

function getResourceContext(resource: CloudinaryResource) {
  const context = resource.context ?? {};
  const customContext = context.custom;

  if (customContext && typeof customContext === "object") {
    return customContext;
  }

  return context as Record<string, string>;
}

async function searchProgramFolder(folder: string): Promise<CloudinaryResource[]> {
  const resources: CloudinaryResource[] = [];
  let nextCursor: string | undefined;

  do {
    const response = await getCloudinary().search
      .expression(`resource_type:image AND asset_folder="${folder}"`)
      .with_field("context")
      .max_results(500)
      .next_cursor(nextCursor)
      .execute();

    resources.push(...((response.resources || []) as CloudinaryResource[]));
    nextCursor = response.next_cursor;
  } while (nextCursor);

  return resources;
}

function compareFilesByPageOrder(first: File, second: File) {
  const firstOrder = getFileNameOrder(first.name);
  const secondOrder = getFileNameOrder(second.name);

  if (firstOrder !== secondOrder) return firstOrder - secondOrder;
  return first.name.localeCompare(second.name, undefined, { numeric: true, sensitivity: "base" });
}

function getFileNameOrder(fileName: string) {
  const match = fileName.match(/^0*(\d+)(?:[_\-.].*)?$/);
  return match ? Number(match[1]) : Number.MAX_SAFE_INTEGER;
}

function getPublicIdBasename(publicId: string) {
  return publicId.split("/").pop() || publicId;
}

function getSafeFileStem(fileName: string) {
  const stem = fileName.replace(/\.[^.]+$/, "");
  const cleanStem = stem
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return cleanStem || "page";
}

function normalizeProgramName(name: string, slug: string) {
  return name.trim() || formatSlugName(slug);
}

function normalizeProgramMetadata(data: unknown): ProgramMetadata[] {
  if (!Array.isArray(data)) return [];

  return data
    .map((item) => {
      const raw = item && typeof item === "object" ? (item as Partial<ProgramMetadata>) : {};
      const slug = String(raw.slug || "").trim().toLowerCase();
      const name = normalizeProgramName(String(raw.name || ""), slug);
      const ticketUrl = normalizeTicketUrl(String(raw.ticketUrl || ""));

      return { slug, name, ticketUrl };
    })
    .filter((program) => isValidProgramSlug(program.slug));
}

function normalizeTicketUrl(url: string) {
  return url.trim();
}

function formatSlugName(slug: string) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ") || slug;
}

function isCloudinaryNotFound(error: unknown) {
  return getCloudinaryHttpCode(error) === 404;
}

function isCloudinaryAlreadyExists(error: unknown) {
  return getCloudinaryHttpCode(error) === 409;
}

function getCloudinaryHttpCode(error: unknown) {
  if (typeof error !== "object" || error === null) return undefined;

  const directCode = (error as { http_code?: unknown }).http_code;
  if (typeof directCode === "number") return directCode;

  const nestedError = (error as { error?: unknown }).error;
  if (typeof nestedError !== "object" || nestedError === null) return undefined;

  const nestedCode = (nestedError as { http_code?: unknown }).http_code;
  return typeof nestedCode === "number" ? nestedCode : undefined;
}
