import { notFound } from "next/navigation"
import { getPlatformById, getIntegrationTypes, getAllWorkspacesNav } from "@/db/queries/platform"
import PlatformNav    from "./_components/PlatformNav"
import WorkspaceForm  from "./_components/WorkspaceForm"
import BrandForm      from "./_components/BrandForm"

type Props = { params: Promise<{ id: string }> }

export default async function PlatformPage({ params }: Props) {
  const { id: rawId } = await params
  const id = parseInt(rawId)
  if (isNaN(id)) notFound()

  const [platform, integrationTypes, allWorkspaces] = await Promise.all([
    getPlatformById(id),
    getIntegrationTypes(),
    getAllWorkspacesNav(),
  ])

  if (!platform) notFound()

  return (
    <>
      <h1 className="page-title">{platform.name}</h1>

      <div className="page">
        <div className="page-filters">
          <PlatformNav workspaces={allWorkspaces} currentId={id} />
        </div>

        <div className="page-content">
          <WorkspaceForm platform={platform} integrationTypes={integrationTypes} />

          {platform.brands.map((brand) => (
            <BrandForm
              key={brand.id}
              brand={brand}
              workspaceId={platform.id}
              regSync={platform.regSync}
              trSync={platform.trSync}
              actSync={platform.actSync}
            />
          ))}
        </div>
      </div>
    </>
  )
}
