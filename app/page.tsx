import { Invitation } from "../components/Invitation"
import { wedding } from "../content/wedding"
import { listPhotos } from "../lib/photos"

export default function Page() {
  return <Invitation wedding={wedding} photos={listPhotos()} />
}
