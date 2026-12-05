import { getBuckwheatItem, getBuckwheatFilters } from "@/app/grid/service_repository/GridRepository";

export async function POST(request) {
    const body = await request.json();

    let buckwheat_item = await getBuckwheatItem(body.buckwheat_id);
    buckwheat_item['filters'] = getBuckwheatFilters(buckwheat_item.id);
    const content = buckwheat_item;

    return Response.json(content, { status: 200 });
}