var { BaseTransition: e, BaseTransitionPropsValidators: t, Comment: n, DeprecationTypes: r, EffectScope: i, ErrorCodes: ee, ErrorTypeStrings: a, Fragment: o, KeepAlive: s, ReactiveEffect: c, Static: l, Suspense: te, Teleport: u, Text: d, TrackOpTypes: f, Transition: p, TransitionGroup: m, TriggerOpTypes: h, VueElement: g, __esModule: _, assertNumber: v, callWithAsyncErrorHandling: y, callWithErrorHandling: b, camelize: x, capitalize: S, cloneVNode: C, compatUtils: w, compile: T, computed: E, createApp: D, createBlock: O, createCommentVNode: k, createElementBlock: A, createElementVNode: j, createHydrationRenderer: M, createPropsRestProxy: ne, createRenderer: N, createSSRApp: P, createSlots: F, createStaticVNode: I, createTextVNode: L, createVNode: R, customRef: re, defineAsyncComponent: z, defineComponent: B, defineCustomElement: ie, defineEmits: V, defineExpose: ae, defineModel: H, defineOptions: U, defineProps: oe, defineSSRCustomElement: W, defineSlots: se, devtools: ce, effect: G, effectScope: le, getCurrentInstance: ue, getCurrentScope: de, getCurrentWatcher: fe, getTransitionRawChildren: K, guardReactiveProps: pe, h: me, handleError: he, hasInjectionContext: ge, hydrate: _e, hydrateOnIdle: ve, hydrateOnInteraction: ye, hydrateOnMediaQuery: be, hydrateOnVisible: xe, initCustomFormatter: Se, initDirectivesForSSR: Ce, inject: we, isMemoSame: Te, isProxy: Ee, isReactive: De, isReadonly: Oe, isRef: ke, isRuntimeOnly: Ae, isShallow: je, isVNode: Me, markRaw: Ne, mergeDefaults: Pe, mergeModels: Fe, mergeProps: Ie, nextTick: Le, nodeOps: Re, normalizeClass: q, normalizeProps: ze, normalizeStyle: Be, onActivated: Ve, onBeforeMount: He, onBeforeUnmount: Ue, onBeforeUpdate: We, onDeactivated: Ge, onErrorCaptured: Ke, onMounted: qe, onRenderTracked: Je, onRenderTriggered: Ye, onScopeDispose: Xe, onServerPrefetch: Ze, onUnmounted: Qe, onUpdated: $e, onWatcherCleanup: et, openBlock: J, patchProp: tt, popScopeId: nt, provide: rt, proxyRefs: it, pushScopeId: at, queuePostFlushCb: ot, reactive: Y, readonly: st, ref: X, registerRuntimeCompiler: ct, render: lt, renderList: Z, renderSlot: ut, resolveComponent: dt, resolveDirective: ft, resolveDynamicComponent: pt, resolveFilter: mt, resolveTransitionHooks: ht, setBlockTracking: gt, setDevtoolsHook: _t, setTransitionHooks: vt, shallowReactive: yt, shallowReadonly: bt, shallowRef: xt, ssrContextKey: St, ssrUtils: Ct, stop: wt, toDisplayString: Q, toHandlerKey: Tt, toHandlers: Et, toRaw: Dt, toRef: Ot, toRefs: kt, toValue: At, transformVNodeArgs: jt, triggerRef: Mt, unref: $, useAttrs: Nt, useCssModule: Pt, useCssVars: Ft, useHost: It, useId: Lt, useModel: Rt, useSSRContext: zt, useShadowRoot: Bt, useSlots: Vt, useTemplateRef: Ht, useTransitionState: Ut, vModelCheckbox: Wt, vModelDynamic: Gt, vModelRadio: Kt, vModelSelect: qt, vModelText: Jt, vShow: Yt, version: Xt, warn: Zt, watch: Qt, watchEffect: $t, watchPostEffect: en, watchSyncEffect: tn, withAsyncContext: nn, withCtx: rn, withDefaults: an, withDirectives: on, withKeys: sn, withMemo: cn, withModifiers: ln, withScopeId: un } = window.Inventoros.Vue, dn = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
}, fn = { class: "ss" }, pn = ["aria-label"], mn = [
	"disabled",
	"aria-pressed",
	"onClick"
], hn = { class: "ss-grid" }, gn = { class: "ss-card" }, _n = {
	class: "ss-label",
	for: "ss-scan"
}, vn = { class: "ss-scanrow" }, yn = ["placeholder"], bn = ["title", "aria-label"], xn = ["role"], Sn = {
	key: 1,
	class: "ss-message ss-message-info",
	role: "status"
}, Cn = {
	key: 0,
	class: "ss-card ss-result",
	"aria-live": "polite"
}, wn = {
	key: 0,
	class: "ss-idle"
}, Tn = { class: "ss-idle-title" }, En = { class: "ss-muted" }, Dn = {
	key: 1,
	class: "ss-bad ss-big",
	role: "alert"
}, On = { class: "ss-kind" }, kn = { class: "ss-name" }, An = {
	key: 0,
	class: "ss-variant"
}, jn = { class: "ss-facts" }, Mn = { class: "ss-onhand" }, Nn = {
	key: 0,
	class: "ss-note"
}, Pn = { class: "ss-sub" }, Fn = {
	key: 1,
	class: "ss-rows"
}, In = { key: 0 }, Ln = { class: "ss-qty" }, Rn = {
	key: 2,
	class: "ss-muted"
}, zn = ["href"], Bn = { class: "ss-kind" }, Vn = { class: "ss-name" }, Hn = { class: "ss-facts" }, Un = { key: 0 }, Wn = { class: "ss-sub" }, Gn = {
	key: 0,
	class: "ss-rows"
}, Kn = { class: "ss-qty" }, qn = {
	key: 1,
	class: "ss-muted"
}, Jn = {
	key: 1,
	class: "ss-card"
}, Yn = { class: "ss-steps" }, Xn = { class: "ss-sub" }, Zn = {
	key: 0,
	class: "ss-rows"
}, Qn = { class: "ss-qty" }, $n = {
	key: 1,
	class: "ss-muted"
}, er = {
	key: 2,
	class: "ss-card"
}, tr = ["aria-label"], nr = ["aria-pressed", "onClick"], rr = { class: "ss-steps" }, ir = {
	key: 0,
	class: "ss-hint"
}, ar = {
	key: 3,
	class: "ss-card"
}, or = ["aria-label"], sr = ["aria-pressed"], cr = ["aria-pressed"], lr = {
	key: 1,
	class: "ss-steps"
}, ur = {
	key: 2,
	class: "ss-muted"
}, dr = { class: "ss-doc" }, fr = { class: "ss-kind" }, pr = { class: "ss-name" }, mr = { class: "ss-muted" }, hr = ["disabled"], gr = { class: "ss-rows" }, _r = { class: "ss-grow" }, vr = { class: "ss-qty" }, yr = { class: "ss-hint" }, br = {
	key: 4,
	class: "ss-card"
}, xr = {
	key: 0,
	class: "ss-muted"
}, Sr = {
	key: 1,
	class: "ss-muted"
}, Cr = { class: "ss-sub ss-sub-first" }, wr = { class: "ss-pickers" }, Tr = ["onClick"], Er = { class: "ss-doc" }, Dr = { class: "ss-kind" }, Or = { class: "ss-name" }, kr = { class: "ss-muted" }, Ar = { class: "ss-steps" }, jr = {
	key: 5,
	class: "ss-card"
}, Mr = {
	key: 0,
	class: "ss-muted"
}, Nr = { class: "ss-doc" }, Pr = { class: "ss-kind" }, Fr = { class: "ss-name" }, Ir = { class: "ss-muted" }, Lr = ["disabled"], Rr = { class: "ss-rows" }, zr = { class: "ss-bin" }, Br = { class: "ss-grow" }, Vr = { class: "ss-qty" }, Hr = { class: "ss-hint" }, Ur = { class: "ss-card" }, Wr = { class: "ss-sub ss-sub-first" }, Gr = { class: "ss-keys" }, Kr = ["href"], qr = {
	key: 0,
	class: "ss-card"
}, Jr = { class: "ss-sub ss-sub-first" }, Yr = { class: "ss-history" }, Xr = ["onClick"], Zr = { class: "ss-history-text" }, Qr = { class: "ss-card" }, $r = { class: "ss-sub ss-sub-first" }, ei = {
	key: 0,
	class: "ss-muted"
}, ti = {
	key: 1,
	class: "ss-activity"
}, ni = /*#__PURE__*/ dn({
	__name: "Station",
	props: {
		title: {
			type: String,
			default: ""
		},
		lookupUrl: {
			type: String,
			required: !0
		},
		urls: {
			type: Object,
			default: () => ({})
		},
		can: {
			type: Object,
			default: () => ({})
		},
		adjustmentTypes: {
			type: Array,
			default: () => ["correction"]
		}
	},
	setup(e) {
		let { layouts: { AppLayout: t }, ui: { PageHeader: n, BarcodeScannerModal: r }, Inertia: { Head: i } } = window.Inventoros, ee = window.Inventoros.plugin("scan-station"), a = (e, t) => ee.i18n.t(e, t), s = e, c = [
			"lookup",
			"move",
			"adjust",
			"receive",
			"count",
			"pick"
		], l = (e) => e === "lookup" || (e === "receive" ? !!(s.can.receive || s.can.blindReceive) : !!s.can[e]), te = E(() => c.map((e, t) => ({
			name: e,
			number: t + 1,
			allowed: l(e)
		}))), u = X("lookup"), d = X(""), f = X(null), p = X(!1), m = X(null), h = X(null), g = X([]), _ = X([]), v = X(!1), y = X(null), b = Y({
			item: null,
			from: null,
			to: null
		}), x = Y({
			item: null,
			location: void 0,
			type: s.adjustmentTypes[0] || "correction"
		}), S = Y({
			blind: !s.can.receive,
			po: null,
			lines: [],
			location: null,
			last: null,
			item: null,
			bin: null
		}), C = Y({
			audits: [],
			loaded: !1,
			audit: null,
			location: null,
			item: null
		}), w = Y({
			order: null,
			lines: [],
			last: null
		}), T = () => Le(() => f.value?.focus()), D = (e, t) => {
			h.value = {
				kind: e,
				text: t
			};
		}, O = (e) => e ? e.code || e.name : "", M = (e) => e ? [e.sku, e.name].filter(Boolean).join(" - ") : "", ne = () => document.querySelector("meta[name=\"csrf-token\"]")?.getAttribute("content") || decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || ""), N = async (e, t) => {
			let n = ne();
			try {
				let r = await fetch(e, {
					method: "POST",
					credentials: "same-origin",
					headers: {
						"Content-Type": "application/json",
						Accept: "application/json",
						"X-Requested-With": "XMLHttpRequest",
						"X-XSRF-TOKEN": n,
						"X-CSRF-TOKEN": n
					},
					body: JSON.stringify(t || {})
				}), i = null;
				try {
					i = await r.json();
				} catch {
					i = null;
				}
				if (r.ok) return {
					ok: !0,
					data: i
				};
				let ee = i?.errors ? Object.values(i.errors)[0]?.[0] : null;
				return {
					ok: !1,
					error: r.status === 403 ? a("forbidden") : ee || i?.message || a("failed")
				};
			} catch {
				return {
					ok: !1,
					error: a("failed")
				};
			}
		}, P = async () => {
			if (!s.urls.history) return;
			let e = await N(s.urls.history);
			e.ok && (_.value = e.data.history || []);
		}, F = async (e) => {
			let t = await N(s.lookupUrl, { code: e });
			return t.ok ? t.data.found ? t.data : (D("bad", a("notFound", { code: e })), null) : (D("bad", t.error), null);
		}, I = (e) => e.type === "product" ? e.product.has_variants ? (D("bad", a("hasVariants")), null) : {
			...e.product,
			locations: e.locations
		} : (D("bad", a("needItem")), null), re = (e) => e.type === "location" ? e.location : (D("bad", a("needLocation")), null), z = (e, { signed: t = !1, zero: n = !1 } = {}) => {
			if (!/^[+-]?\d{1,8}$/.test(e)) return null;
			let r = parseInt(e, 10);
			return !t && r < 0 || !n && r === 0 ? null : r;
		}, B = E(() => {
			switch (u.value) {
				case "move": return b.item ? b.from ? b.to ? "quantity" : "to" : "from" : "item";
				case "adjust": return x.item ? x.location === void 0 ? "locationOptional" : "signedQuantity" : "item";
				case "receive": return S.blind ? S.item ? S.bin ? "quantity" : "location" : "item" : S.po ? "receiveItem" : "po";
				case "count": return C.audit ? C.item ? "counted" : "countItem" : "audit";
				case "pick": return w.order ? "pickItem" : "order";
				default: return "any";
			}
		}), ie = E(() => a(`prompt.${B.value}`)), V = E(() => w.lines.reduce((e, t) => e + t.scanned, 0)), ae = E(() => w.lines.length > 0 && w.lines.every((e) => e.scanned >= e.quantity)), H = E(() => S.lines.reduce((e, t) => e + t.scanned, 0)), U = (e = u.value) => {
			e === "move" && Object.assign(b, {
				item: null,
				from: null,
				to: null
			}), e === "adjust" && Object.assign(x, {
				item: null,
				location: void 0
			}), e === "receive" && Object.assign(S, {
				po: null,
				lines: [],
				location: null,
				last: null,
				item: null,
				bin: null
			}), e === "count" && Object.assign(C, {
				location: null,
				item: null
			}), e === "pick" && Object.assign(w, {
				order: null,
				lines: [],
				last: null
			}), e === "lookup" && (m.value = null);
		}, oe = async () => {
			let e = await N(s.urls.audits);
			return C.loaded = !0, e.ok ? (C.audits = e.data.audits || [], C.audits.length === 1 && (C.audit = C.audits[0]), null) : D("bad", e.error);
		}, W = (e) => c.includes(e) ? l(e) ? (u.value = e, h.value = null, e === "count" && !C.loaded && oe(), T()) : D("bad", a("forbidden")) : null, se = async (e, t, n) => {
			let r = t.toLowerCase(), i = e.filter((e) => e.codes.includes(r));
			if (!i.length) {
				let n = await F(t);
				if (!n) return {
					data: null,
					line: null,
					known: !1
				};
				if (n.type !== "product" || (i = e.filter((e) => e.product_id === n.product.id && (e.variant_id || null) === (n.product.variant_id || null)), !i.length)) return {
					data: n,
					line: null,
					known: !1
				};
			}
			return {
				data: null,
				line: i.find(n) || null,
				known: !0
			};
		}, ce = {
			async lookup(e) {
				let t = await N(s.lookupUrl, { code: e });
				if (!t.ok) return m.value = null, D("bad", t.error);
				let n = t.data;
				return m.value = n, g.value = [{
					code: e,
					found: n.found,
					label: n.found ? n.type === "product" ? n.product.name : n.location.name : "",
					at: (/* @__PURE__ */ new Date()).toLocaleTimeString()
				}, ...g.value].slice(0, 8), null;
			},
			async move(e) {
				if (B.value === "quantity") {
					let t = z(e);
					if (!t) return D("bad", a("needQuantity"));
					let n = {
						product_id: b.item.id,
						variant_id: b.item.variant_id,
						from_location_id: b.from.id,
						to_location_id: b.to.id,
						quantity: t
					}, r = await N(s.urls.move, n);
					if (!r.ok) return D("bad", r.error);
					let i = a("moved", {
						quantity: t,
						item: b.item.sku,
						from: O(b.from),
						to: O(b.to)
					});
					return D("ok", r.data.pending ? a("sentForApproval", { reference: r.data.reference }) : i), y.value = r.data.pending ? null : {
						url: s.urls.move,
						body: {
							...n,
							from_location_id: b.to.id,
							to_location_id: b.from.id
						},
						text: i
					}, U(), P();
				}
				let t = await F(e);
				if (!t) return null;
				if (B.value === "item") {
					let e = I(t);
					return e && (b.item = e, h.value = null), null;
				}
				let n = re(t);
				if (!n) return null;
				if (B.value === "from") b.from = n;
				else if (n.id === b.from.id) return D("bad", a("sameLocation"));
				else b.to = n;
				return h.value = null, null;
			},
			async adjust(e) {
				if (B.value === "signedQuantity") {
					let t = z(e, { signed: !0 });
					if (!t) return D("bad", a("needSignedQuantity"));
					let n = {
						product_id: x.item.id,
						variant_id: x.item.variant_id,
						location_id: x.location?.id || null,
						quantity: t,
						type: x.type
					}, r = await N(s.urls.adjust, n);
					if (!r.ok) return D("bad", r.error);
					let i = a("adjusted", {
						quantity: t > 0 ? `+${t}` : t,
						item: x.item.sku,
						stock: r.data.product.stock
					});
					return D("ok", r.data.pending ? a("adjustmentForApproval") : i), y.value = r.data.pending ? null : {
						url: s.urls.adjust,
						body: {
							...n,
							quantity: -t,
							type: "correction",
							reason: "Undo at scan station"
						},
						text: i
					}, U(), P();
				}
				let t = await F(e);
				if (!t) return null;
				if (B.value === "item") {
					let e = I(t);
					return e && (x.item = e, h.value = null), null;
				}
				let n = re(t);
				return n && (x.location = n, h.value = null), null;
			},
			async receive(e) {
				if (S.blind) {
					if (B.value === "quantity") {
						let t = z(e);
						if (!t) return D("bad", a("needQuantity"));
						let n = {
							product_id: S.item.id,
							variant_id: S.item.variant_id,
							location_id: S.bin.id,
							quantity: t,
							type: "receipt"
						}, r = await N(s.urls.adjust, n);
						if (!r.ok) return D("bad", r.error);
						let i = a("received", {
							quantity: t,
							item: S.item.sku,
							location: O(S.bin)
						});
						return D("ok", r.data.pending ? a("adjustmentForApproval") : i), y.value = r.data.pending ? null : {
							url: s.urls.adjust,
							body: {
								...n,
								quantity: -t,
								type: "correction",
								reason: "Undo at scan station"
							},
							text: i
						}, S.item = null, P();
					}
					let t = await F(e);
					if (!t) return null;
					if (t.type === "location") return S.bin = t.location, h.value = null, null;
					let n = I(t);
					return n && (S.item = n, h.value = null), null;
				}
				if (!S.po) {
					let t = await N(s.urls.po, { code: e });
					return t.ok ? t.data.found ? t.data.purchase_order.can_receive ? (S.po = t.data.purchase_order, S.lines = t.data.lines.map((e) => ({
						...e,
						scanned: 0
					})), h.value = null, null) : D("bad", a("poClosed", { number: t.data.purchase_order.number })) : D("bad", a("poNotFound", { code: e })) : D("bad", t.error);
				}
				let t = await se(S.lines, e, (e) => e.scanned < e.remaining);
				return t.data?.type === "location" ? (S.location = t.data.location, D("info", a("receivingInto", { location: O(S.location) }))) : t.known ? t.line ? (t.line.scanned += 1, S.last = t.line, D("ok", a("lineProgress", {
					item: t.line.sku,
					done: t.line.scanned,
					of: t.line.remaining
				}))) : D("bad", a("lineFull")) : t.data ? D("bad", a("notOnPo")) : null;
			},
			async count(e) {
				if (!C.audit) {
					let t = e.toLowerCase(), n = C.audits.find((e) => String(e.number).toLowerCase() === t);
					return n ? (C.audit = n, h.value = null, null) : D("bad", a("auditNotFound"));
				}
				if (C.item) {
					let t = z(e, { zero: !0 });
					if (t === null) return D("bad", a("needCount"));
					let n = await N(s.urls.count, {
						audit_id: C.audit.id,
						item_id: C.item.id,
						quantity: t
					});
					return n.ok ? (D("ok", a("counted", {
						quantity: t,
						item: C.item.sku
					})), C.item = null, P()) : D("bad", n.error);
				}
				let t = await N(s.urls["count-find"], {
					audit_id: C.audit.id,
					code: e,
					location_id: C.location?.id || null
				});
				if (!t.ok) return D("bad", t.error);
				let n = t.data;
				return n.location ? (C.location = n.location, D("info", a("countingAt", { location: O(n.location) }))) : n.found ? n.ambiguous ? D("bad", a("scanLocationFirst")) : (C.item = n.items[0], h.value = null, null) : D("bad", a("notInAudit"));
			},
			async pick(e) {
				if (!w.order) {
					let t = await N(s.urls.order, { code: e });
					return t.ok ? t.data.found ? (w.order = t.data.order, w.lines = t.data.lines.map((e) => ({
						...e,
						scanned: 0
					})), h.value = null, null) : D("bad", a("orderNotFound", { code: e })) : D("bad", t.error);
				}
				let t = await se(w.lines, e, (e) => e.scanned < e.quantity);
				return t.known ? t.line ? (t.line.scanned += 1, w.last = t.line, ae.value ? D("ok", a("orderComplete")) : D("info", a("lineProgress", {
					item: t.line.sku,
					done: t.line.scanned,
					of: t.line.quantity
				}))) : D("bad", a("lineFull")) : t.data ? D("bad", a("notOnOrder")) : null;
			}
		}, G = async () => {
			if (p.value) return null;
			if (u.value === "receive" && !S.blind && S.po) {
				if (!H.value) return D("bad", a("nothingScanned"));
				p.value = !0;
				let e = H.value, t = S.po.number, n = await N(s.urls.receive, {
					purchase_order_id: S.po.id,
					location_id: S.location?.id || null,
					items: S.lines.filter((e) => e.scanned > 0).map((e) => ({
						id: e.id,
						quantity: e.scanned
					}))
				});
				if (p.value = !1, !n.ok) return D("bad", n.error);
				D("ok", a("poReceived", {
					quantity: e,
					number: t
				})), y.value = null, U(), P();
			} else if (u.value === "pick" && w.order) {
				if (!V.value) return D("bad", a("nothingScanned"));
				p.value = !0;
				let e = ae.value, t = w.order.number, n = await N(s.urls["order-done"], {
					order_id: w.order.id,
					units: V.value,
					complete: e
				});
				if (p.value = !1, !n.ok) return D("bad", n.error);
				D("ok", a(e ? "orderChecked" : "orderPartly", { number: t })), U(), P();
			} else D("info", a("nothingToFinish"));
			return T();
		}, le = async () => {
			if (p.value) return null;
			let e = () => (h.value = null, T());
			if (u.value === "move" && b.item) return b.to ? b.to = null : b.from ? b.from = null : b.item = null, e();
			if (u.value === "adjust" && x.item) return x.location === void 0 ? x.item = null : x.location = void 0, e();
			if (u.value === "receive" && S.blind && (S.item || S.bin)) return S.item ? S.item = null : S.bin = null, e();
			if (u.value === "receive" && S.last?.scanned > 0) return --S.last.scanned, e();
			if (u.value === "pick" && w.last?.scanned > 0) return --w.last.scanned, e();
			if (u.value === "count" && C.item) return C.item = null, e();
			if (!y.value) return D("info", a("nothingToUndo")), T();
			p.value = !0;
			let t = y.value, n = await N(t.url, t.body);
			return p.value = !1, n.ok ? (y.value = null, D("ok", a("undone", { text: t.text })), P()) : D("bad", n.error), T();
		}, ue = () => {
			d.value = "", h.value = null, U(), T();
		}, de = (e) => {
			let t = e.toUpperCase();
			return t.startsWith("SS:") ? (t === "SS:FINISH" ? G() : t === "SS:UNDO" ? le() : t === "SS:CLEAR" ? ue() : /^SS:MODE:[1-6]$/.test(t) ? W(c[Number(t.slice(-1)) - 1]) : D("bad", a("unknownCommand")), !0) : !1;
		}, fe = (e) => {
			let t = /^[*x](\d{1,6})$/i.exec(e);
			if (!t) return !1;
			let n = u.value === "pick" ? w.last : u.value === "receive" && !S.blind ? S.last : null;
			if (!n) return !1;
			let r = u.value === "pick" ? n.quantity : n.remaining;
			return n.scanned = Math.min(r, parseInt(t[1], 10)), D("ok", a("lineProgress", {
				item: n.sku,
				done: n.scanned,
				of: r
			})), !0;
		}, K = async (e = d.value) => {
			let t = String(e || "").trim();
			if (!p.value) {
				if (d.value = "", !t) B.value === "locationOptional" && (x.location = null, h.value = null);
				else if (!(de(t) || fe(t))) {
					p.value = !0;
					try {
						await ce[u.value](t);
					} finally {
						p.value = !1, T();
					}
				}
			}
		}, pe = (e) => {
			v.value = !1, K(e);
		}, me = (e) => {
			S.blind !== e && s.can.receive && s.can.blindReceive && (U("receive"), S.blind = e, h.value = null, T());
		}, he = (e) => {
			x.type = e, T();
		}, ge = (e) => {
			Object.assign(C, {
				audit: e,
				item: null,
				location: null
			}), h.value = null, T();
		}, _e = (e) => e ? new Date(e).toLocaleString() : null, ve = (e) => {
			if (e.key === "Escape") return ue();
			if (e.key === "F8") return e.preventDefault(), le();
			if (e.key === "F9") return e.preventDefault(), G();
			if (e.altKey && /^[1-6]$/.test(e.key)) return e.preventDefault(), W(c[Number(e.key) - 1]);
			let t = document.activeElement?.tagName;
			return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey || f.value?.focus(), null;
		};
		return qe(() => {
			window.addEventListener("keydown", ve), P(), T();
		}), Ue(() => window.removeEventListener("keydown", ve)), (ee, s) => (J(), A(o, null, [R($(i), { title: a("title") }, null, 8, ["title"]), R($(t), null, {
			default: rn(() => [j("div", fn, [
				R($(n), {
					title: a("title"),
					description: a("description")
				}, null, 8, ["title", "description"]),
				j("nav", {
					class: "ss-modes",
					"aria-label": a("modes")
				}, [(J(!0), A(o, null, Z(te.value, (e) => (J(), A("button", {
					key: e.name,
					type: "button",
					class: q(["ss-mode", { "ss-mode-on": u.value === e.name }]),
					disabled: !e.allowed,
					"aria-pressed": u.value === e.name,
					onClick: (t) => W(e.name)
				}, [j("kbd", null, Q(e.number), 1), L(Q(a(`mode.${e.name}`)), 1)], 10, mn))), 128))], 8, pn),
				j("div", hn, [j("section", null, [j("div", gn, [
					j("label", _n, Q(ie.value), 1),
					j("div", vn, [on(j("input", {
						id: "ss-scan",
						ref_key: "input",
						ref: f,
						"onUpdate:modelValue": s[0] ||= (e) => d.value = e,
						class: "ss-input",
						type: "text",
						autocomplete: "off",
						autocapitalize: "off",
						spellcheck: "false",
						enterkeyhint: "done",
						placeholder: a("scanPlaceholder"),
						onKeydown: s[1] ||= sn(ln((e) => K(), ["prevent"]), ["enter"])
					}, null, 40, yn), [[Jt, d.value]]), j("button", {
						type: "button",
						class: "ss-camera",
						title: a("camera"),
						"aria-label": a("camera"),
						onClick: s[2] ||= (e) => v.value = !0
					}, [...s[7] ||= [j("svg", {
						width: "20",
						height: "20",
						viewBox: "0 0 24 24",
						fill: "none",
						stroke: "currentColor",
						"stroke-width": "2",
						"stroke-linecap": "round",
						"stroke-linejoin": "round",
						"aria-hidden": "true"
					}, [j("path", { d: "M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10" })], -1)]], 8, bn)]),
					h.value ? (J(), A("p", {
						key: 0,
						class: q(["ss-message", `ss-message-${h.value.kind}`]),
						role: h.value.kind === "bad" ? "alert" : "status"
					}, Q(h.value.text), 11, xn)) : p.value ? (J(), A("p", Sn, Q(a("looking")), 1)) : k("", !0)
				]), u.value === "lookup" ? (J(), A("div", Cn, [m.value ? m.value.found ? m.value.type === "product" ? (J(), A(o, { key: 2 }, [
					j("p", On, Q(a("product")), 1),
					j("h2", kn, [L(Q(m.value.product.name), 1), m.value.product.variant ? (J(), A("span", An, " / " + Q(m.value.product.variant), 1)) : k("", !0)]),
					j("dl", jn, [
						j("div", null, [j("dt", null, Q(a("sku")), 1), j("dd", null, Q(m.value.product.sku || "-"), 1)]),
						j("div", null, [j("dt", null, Q(a("barcode")), 1), j("dd", null, Q(m.value.product.barcode || "-"), 1)]),
						j("div", Mn, [j("dt", null, Q(a("onHand")), 1), j("dd", null, Q(m.value.product.stock), 1)])
					]),
					m.value.product.has_variants ? (J(), A("p", Nn, Q(a("hasVariants")), 1)) : k("", !0),
					j("h3", Pn, Q(a("stockByLocation")), 1),
					m.value.locations.length ? (J(), A("ul", Fn, [(J(!0), A(o, null, Z(m.value.locations, (e, t) => (J(), A("li", { key: t }, [j("span", null, [j("strong", null, Q(e.code || e.name), 1), e.warehouse || e.code && e.name ? (J(), A("small", In, Q([e.code ? e.name : null, e.warehouse].filter(Boolean).join(" / ")), 1)) : k("", !0)]), j("span", Ln, Q(e.quantity), 1)]))), 128))])) : (J(), A("p", Rn, [L(Q(a("noBins")) + " ", 1), m.value.default_location ? (J(), A(o, { key: 0 }, [L(Q(a("defaultLocation", { name: m.value.default_location })), 1)], 64)) : k("", !0)])),
					j("a", {
						class: "ss-link",
						href: m.value.product.url
					}, Q(a("openProduct")), 9, zn)
				], 64)) : (J(), A(o, { key: 3 }, [
					j("p", Bn, Q(a("location")), 1),
					j("h2", Vn, Q(m.value.location.code || m.value.location.name), 1),
					j("dl", Hn, [j("div", null, [j("dt", null, Q(a("location")), 1), j("dd", null, Q(m.value.location.name), 1)]), m.value.location.warehouse ? (J(), A("div", Un, [j("dt", null, Q(a("warehouse")), 1), j("dd", null, Q(m.value.location.warehouse), 1)])) : k("", !0)]),
					j("h3", Wn, Q(a("contents")), 1),
					m.value.contents.length ? (J(), A("ul", Gn, [(J(!0), A(o, null, Z(m.value.contents, (e, t) => (J(), A("li", { key: t }, [j("span", null, [j("strong", null, [L(Q(e.name), 1), e.variant ? (J(), A(o, { key: 0 }, [L(" / " + Q(e.variant), 1)], 64)) : k("", !0)]), j("small", null, Q(e.sku), 1)]), j("span", Kn, Q(e.quantity), 1)]))), 128))])) : (J(), A("p", qn, Q(a("empty")), 1))
				], 64)) : (J(), A("p", Dn, Q(a("notFound", { code: m.value.code })), 1)) : (J(), A("div", wn, [j("p", Tn, Q(a("ready")), 1), j("p", En, Q(a("readyHint")), 1)]))])) : u.value === "move" ? (J(), A("div", Jn, [j("ol", Yn, [
					j("li", { class: q({
						"ss-step-done": b.item,
						"ss-step-now": B.value === "item"
					}) }, [j("span", null, Q(a("item")), 1), j("strong", null, Q(M(b.item) || a("waiting")), 1)], 2),
					j("li", { class: q({
						"ss-step-done": b.from,
						"ss-step-now": B.value === "from"
					}) }, [j("span", null, Q(a("from")), 1), j("strong", null, Q(O(b.from) || a("waiting")), 1)], 2),
					j("li", { class: q({
						"ss-step-done": b.to,
						"ss-step-now": B.value === "to"
					}) }, [j("span", null, Q(a("to")), 1), j("strong", null, Q(O(b.to) || a("waiting")), 1)], 2),
					j("li", { class: q({ "ss-step-now": B.value === "quantity" }) }, [j("span", null, Q(a("quantity")), 1), j("strong", null, Q(a("typeAndEnter")), 1)], 2)
				]), b.item ? (J(), A(o, { key: 0 }, [j("h3", Xn, Q(a("stockByLocation")), 1), b.item.locations.length ? (J(), A("ul", Zn, [(J(!0), A(o, null, Z(b.item.locations, (e) => (J(), A("li", { key: e.id }, [j("span", null, [j("strong", null, Q(e.code || e.name), 1)]), j("span", Qn, Q(e.quantity), 1)]))), 128))])) : (J(), A("p", $n, Q(a("noBins")), 1))], 64)) : k("", !0)])) : u.value === "adjust" ? (J(), A("div", er, [
					j("div", {
						class: "ss-chips",
						role: "group",
						"aria-label": a("reason")
					}, [(J(!0), A(o, null, Z(e.adjustmentTypes, (e) => (J(), A("button", {
						key: e,
						type: "button",
						class: q(["ss-chip", { "ss-chip-on": x.type === e }]),
						"aria-pressed": x.type === e,
						onClick: (t) => he(e)
					}, Q(a(`type.${e}`)), 11, nr))), 128))], 8, tr),
					j("ol", rr, [
						j("li", { class: q({
							"ss-step-done": x.item,
							"ss-step-now": B.value === "item"
						}) }, [j("span", null, Q(a("item")), 1), j("strong", null, Q(M(x.item) || a("waiting")), 1)], 2),
						j("li", { class: q({
							"ss-step-done": x.location !== void 0,
							"ss-step-now": B.value === "locationOptional"
						}) }, [j("span", null, Q(a("location")), 1), j("strong", null, Q(x.location === void 0 ? a("waiting") : O(x.location) || a("allStock")), 1)], 2),
						j("li", { class: q({ "ss-step-now": B.value === "signedQuantity" }) }, [j("span", null, Q(a("change")), 1), j("strong", null, Q(a("signedHint")), 1)], 2)
					]),
					x.item ? (J(), A("p", ir, Q(a("onHandNow", { stock: x.item.stock })), 1)) : k("", !0)
				])) : u.value === "receive" ? (J(), A("div", ar, [e.can.receive && e.can.blindReceive ? (J(), A("div", {
					key: 0,
					class: "ss-chips",
					role: "group",
					"aria-label": a("mode.receive")
				}, [j("button", {
					type: "button",
					class: q(["ss-chip", { "ss-chip-on": !S.blind }]),
					"aria-pressed": !S.blind,
					onClick: s[3] ||= (e) => me(!1)
				}, Q(a("againstPo")), 11, sr), j("button", {
					type: "button",
					class: q(["ss-chip", { "ss-chip-on": S.blind }]),
					"aria-pressed": S.blind,
					onClick: s[4] ||= (e) => me(!0)
				}, Q(a("withoutPo")), 11, cr)], 8, or)) : k("", !0), S.blind ? (J(), A("ol", lr, [
					j("li", { class: q({
						"ss-step-done": S.item,
						"ss-step-now": B.value === "item"
					}) }, [j("span", null, Q(a("item")), 1), j("strong", null, Q(M(S.item) || a("waiting")), 1)], 2),
					j("li", { class: q({
						"ss-step-done": S.bin,
						"ss-step-now": B.value === "location"
					}) }, [j("span", null, Q(a("location")), 1), j("strong", null, Q(O(S.bin) || a("waiting")), 1)], 2),
					j("li", { class: q({ "ss-step-now": B.value === "quantity" }) }, [j("span", null, Q(a("quantity")), 1), j("strong", null, Q(a("typeAndEnter")), 1)], 2)
				])) : S.po ? (J(), A(o, { key: 3 }, [
					j("div", dr, [j("div", null, [
						j("p", fr, Q(a("purchaseOrder")), 1),
						j("h2", pr, Q(S.po.number), 1),
						j("p", mr, Q([S.po.supplier, S.location ? a("receivingInto", { location: O(S.location) }) : null].filter(Boolean).join(" / ")), 1)
					]), j("button", {
						type: "button",
						class: "ss-primary",
						disabled: !H.value || p.value,
						onClick: G
					}, Q(a("finishReceive", { quantity: H.value })), 9, hr)]),
					j("ul", gr, [(J(!0), A(o, null, Z(S.lines, (e) => (J(), A("li", {
						key: e.id,
						class: q({
							"ss-row-done": e.remaining > 0 && e.scanned >= e.remaining,
							"ss-row-off": e.remaining === 0
						})
					}, [j("span", _r, [j("strong", null, Q(e.name), 1), j("small", null, Q(e.sku), 1)]), j("span", vr, Q(e.scanned) + " / " + Q(e.remaining), 1)], 2))), 128))]),
					j("p", yr, Q(a("multiplyHint")), 1)
				], 64)) : (J(), A("p", ur, Q(a("scanPoHint")), 1))])) : u.value === "count" ? (J(), A("div", br, [C.audit ? (J(), A(o, { key: 1 }, [j("div", Er, [j("div", null, [
					j("p", Dr, Q(a("audit")), 1),
					j("h2", Or, Q(C.audit.number), 1),
					j("p", kr, Q(C.audit.name), 1)
				]), C.audits.length > 1 ? (J(), A("button", {
					key: 0,
					type: "button",
					class: "ss-secondary",
					onClick: s[5] ||= (e) => ge(null)
				}, Q(a("changeAudit")), 1)) : k("", !0)]), j("ol", Ar, [
					j("li", { class: q({ "ss-step-done": C.location }) }, [j("span", null, Q(a("location")), 1), j("strong", null, Q(O(C.location) || a("anyLocation")), 1)], 2),
					j("li", { class: q({
						"ss-step-done": C.item,
						"ss-step-now": B.value === "countItem"
					}) }, [j("span", null, Q(a("item")), 1), j("strong", null, Q(C.item ? [
						C.item.sku,
						C.item.name,
						C.item.location
					].filter(Boolean).join(" - ") : a("waiting")), 1)], 2),
					j("li", { class: q({ "ss-step-now": B.value === "counted" }) }, [j("span", null, Q(a("countedQuantity")), 1), j("strong", null, Q(C.item && C.item.counted !== null ? a("countedBefore", { quantity: C.item.counted }) : a("typeAndEnter")), 1)], 2)
				])], 64)) : (J(), A(o, { key: 0 }, [C.loaded ? C.audits.length ? (J(), A(o, { key: 2 }, [j("h3", Cr, Q(a("chooseAudit")), 1), j("ul", wr, [(J(!0), A(o, null, Z(C.audits, (e) => (J(), A("li", { key: e.id }, [j("button", {
					type: "button",
					onClick: (t) => ge(e)
				}, [j("strong", null, Q(e.number), 1), j("small", null, Q(e.name), 1)], 8, Tr)]))), 128))])], 64)) : (J(), A("p", Sr, Q(a("noAudits")), 1)) : (J(), A("p", xr, Q(a("looking")), 1))], 64))])) : (J(), A("div", jr, [w.order ? (J(), A(o, { key: 1 }, [
					j("div", Nr, [j("div", null, [
						j("p", Pr, Q(a("order")), 1),
						j("h2", Fr, Q(w.order.number), 1),
						j("p", Ir, Q(w.order.customer), 1)
					]), j("button", {
						type: "button",
						class: "ss-primary",
						disabled: !V.value || p.value,
						onClick: G
					}, Q(a("finishPick")), 9, Lr)]),
					j("ul", Rr, [(J(!0), A(o, null, Z(w.lines, (e) => (J(), A("li", {
						key: e.id,
						class: q({ "ss-row-done": e.scanned >= e.quantity })
					}, [
						j("span", zr, Q(e.bin || "-"), 1),
						j("span", Br, [j("strong", null, Q(e.name), 1), j("small", null, Q(e.sku), 1)]),
						j("span", Vr, Q(e.scanned) + " / " + Q(e.quantity), 1)
					], 2))), 128))]),
					j("p", Hr, Q(a("multiplyHint")), 1)
				], 64)) : (J(), A("p", Mr, Q(a("scanOrderHint")), 1))]))]), j("aside", null, [
					j("div", Ur, [
						j("h3", Wr, Q(a("keys")), 1),
						j("dl", Gr, [
							j("div", null, [j("dt", null, [j("kbd", null, Q(a("keyName.enter")), 1)]), j("dd", null, Q(a("key.enter")), 1)]),
							j("div", null, [j("dt", null, [j("kbd", null, Q(a("keyName.esc")), 1)]), j("dd", null, Q(a("key.esc")), 1)]),
							j("div", null, [j("dt", null, [j("kbd", null, Q(a("keyName.f8")), 1)]), j("dd", null, Q(a("key.undo")), 1)]),
							j("div", null, [j("dt", null, [j("kbd", null, Q(a("keyName.f9")), 1)]), j("dd", null, Q(a("key.finish")), 1)]),
							j("div", null, [j("dt", null, [j("kbd", null, Q(a("keyName.alt")), 1)]), j("dd", null, Q(a("key.mode")), 1)])
						]),
						e.urls.commands ? (J(), A("a", {
							key: 0,
							class: "ss-link",
							href: e.urls.commands,
							target: "_blank",
							rel: "noopener"
						}, Q(a("commandSheet")), 9, Kr)) : k("", !0)
					]),
					u.value === "lookup" && g.value.length ? (J(), A("div", qr, [j("h3", Jr, Q(a("history")), 1), j("ul", Yr, [(J(!0), A(o, null, Z(g.value, (e, t) => (J(), A("li", { key: t }, [j("button", {
						type: "button",
						onClick: (t) => K(e.code)
					}, [
						j("span", {
							class: q(e.found ? "ss-dot-ok" : "ss-dot-bad"),
							"aria-hidden": "true"
						}, null, 2),
						j("span", Zr, [j("strong", null, Q(e.code), 1), j("small", null, Q(e.label || a("notFound", { code: e.code })), 1)]),
						j("time", null, Q(e.at), 1)
					], 8, Xr)]))), 128))])])) : k("", !0),
					j("div", Qr, [j("h3", $r, Q(a("activity")), 1), _.value.length ? (J(), A("ul", ti, [(J(!0), A(o, null, Z(_.value, (e) => (J(), A("li", { key: e.id }, [j("strong", null, Q(e.text), 1), j("small", null, Q([e.user, _e(e.at)].filter(Boolean).join(" / ")), 1)]))), 128))])) : (J(), A("p", ei, Q(a("noActivity")), 1))])
				])]),
				R($(r), {
					show: v.value,
					raw: "",
					onCodeScanned: pe,
					onClose: s[6] ||= (e) => v.value = !1
				}, null, 8, ["show"])
			])]),
			_: 1
		})], 64));
	}
}, [["__scopeId", "data-v-fce2f53f"]]), ri = {
	title: "Scan station",
	description: "Move, adjust, receive, count and pick by scanner. Enter confirms, Esc clears.",
	modes: "Station mode",
	mode: {
		lookup: "Look up",
		move: "Move",
		adjust: "Adjust",
		receive: "Receive",
		count: "Count",
		pick: "Pick"
	},
	prompt: {
		any: "Scan or type a code",
		item: "Scan the item",
		from: "Scan the location to take from",
		to: "Scan the location to put into",
		location: "Scan the location",
		locationOptional: "Scan the location, or press Enter to change the total only",
		quantity: "Type the quantity, then Enter",
		signedQuantity: "Type the change, for example 5 or -2, then Enter",
		po: "Scan the purchase order number",
		receiveItem: "Scan each item received. F9 finishes",
		audit: "Choose a stock audit",
		countItem: "Scan the item to count, or a location first",
		counted: "Type the counted quantity, then Enter",
		order: "Scan the order number",
		pickItem: "Scan each item as you pick it. F9 finishes"
	},
	scanPlaceholder: "Scan...",
	camera: "Scan with camera",
	looking: "Working...",
	ready: "Ready to scan",
	readyHint: "Scan a product barcode, a SKU or a location label.",
	notFound: "Nothing found for \"{code}\"",
	failed: "That did not go through. Check the connection and scan again.",
	forbidden: "You do not have permission to do this.",
	product: "Product",
	location: "Location",
	sku: "SKU",
	barcode: "Barcode",
	onHand: "On hand",
	stockByLocation: "Stock by location",
	noBins: "Not put in bins yet.",
	defaultLocation: "Assigned location: {name}",
	hasVariants: "This product is sold by variant. Scan a variant's barcode.",
	contents: "What this location holds",
	empty: "This location is empty.",
	warehouse: "Warehouse",
	quantity: "Quantity",
	openProduct: "Open product",
	history: "Recent scans",
	activity: "Done at the station",
	noActivity: "Nothing done yet.",
	item: "Item",
	from: "From",
	to: "To",
	change: "Change",
	reason: "Reason",
	waiting: "Waiting for scan",
	typeAndEnter: "Type a number, then Enter",
	signedHint: "5 adds five, -2 removes two",
	allStock: "Total only, no location",
	anyLocation: "Any location in this audit",
	onHandNow: "On hand now: {stock}",
	needItem: "That is a location. Scan an item.",
	needLocation: "That is an item. Scan a location label.",
	needQuantity: "Type a whole number above zero.",
	needSignedQuantity: "Type a whole number, for example 5 or -2.",
	needCount: "Type the counted quantity as a whole number.",
	sameLocation: "That is the location you are taking from. Scan a different one.",
	moved: "Moved {quantity} x {item} from {from} to {to}",
	sentForApproval: "Transfer {reference} was sent for approval. Stock moves once it is approved.",
	adjusted: "Adjusted {item} by {quantity}. On hand now: {stock}",
	adjustmentForApproval: "Sent for approval. Stock changes once it is approved.",
	received: "Received {quantity} x {item} into {location}",
	type: {
		correction: "Correction",
		recount: "Recount",
		damage: "Damage",
		loss: "Loss",
		return: "Return"
	},
	againstPo: "Against a purchase order",
	withoutPo: "Without a purchase order",
	scanPoHint: "Scan the number printed on the purchase order to begin.",
	purchaseOrder: "Purchase order",
	poNotFound: "No purchase order \"{code}\"",
	poClosed: "{number} cannot receive goods. It must be sent to the supplier and not yet fully received.",
	receivingInto: "Receiving into {location}",
	notOnPo: "That item is not on this purchase order.",
	lineFull: "That line is already complete.",
	lineProgress: "{item}: {done} of {of}",
	multiplyHint: "Each scan counts one. Type *5 and Enter to set the last line to 5.",
	finishReceive: "Receive {quantity} (F9)",
	poReceived: "Received {quantity} units on {number}",
	nothingScanned: "Nothing scanned yet.",
	audit: "Stock audit",
	chooseAudit: "Audits being counted",
	changeAudit: "Change audit",
	noAudits: "No stock audit is being counted. Start one under Stock audits first.",
	auditNotFound: "Choose an audit from the list first.",
	countingAt: "Counting at {location}",
	notInAudit: "That item is not part of this audit.",
	scanLocationFirst: "This item is counted in more than one location. Scan the location first.",
	countedQuantity: "Counted",
	countedBefore: "Counted {quantity} before. Type the new count.",
	counted: "Counted {quantity} x {item}",
	order: "Order",
	scanOrderHint: "Scan the order number to begin. Lines are listed in walking order by bin.",
	orderNotFound: "No order \"{code}\"",
	notOnOrder: "Wrong item: it is not on this order.",
	orderComplete: "Every line is picked. Press F9 to finish.",
	finishPick: "Finish (F9)",
	orderChecked: "{number} picked and checked",
	orderPartly: "{number} saved as partly picked",
	nothingToFinish: "Nothing to finish here.",
	nothingToUndo: "Nothing to undo.",
	undone: "Undone: {text}",
	unknownCommand: "Unknown command barcode.",
	keys: "Keys",
	keyName: {
		enter: "Enter",
		esc: "Esc",
		f8: "F8",
		f9: "F9",
		alt: "Alt 1-6"
	},
	key: {
		enter: "Confirm",
		esc: "Clear",
		undo: "Undo last step",
		finish: "Finish",
		mode: "Switch mode"
	},
	commandSheet: "Print command barcodes"
};
// plugins/scan-station/ui/src/main.js
function ii(e) {
	e.i18n.addMessages("en", ri), e.registerPage("Station", ni);
}
export { ii as default };
