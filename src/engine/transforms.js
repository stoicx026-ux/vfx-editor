export function applyTransforms(ctx, layer) {
	const { x, y, scale, rotation } = layer.transform;

	ctx.translate(x, y);
	ctx.rotate((rotation * Math.PI) / 180);
	ctx.scale(scale, scale);
}
