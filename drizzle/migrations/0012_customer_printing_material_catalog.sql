CREATE TABLE public.printing_material_catalog (
  material_id uuid PRIMARY KEY REFERENCES public.materials(id) ON DELETE CASCADE,
  code text NOT NULL,
  name text NOT NULL,
  family text NOT NULL,
  in_stock boolean NOT NULL
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.printing_material_catalog TO authenticated;
GRANT ALL ON public.printing_material_catalog TO service_role;
REVOKE ALL ON public.printing_material_catalog FROM anon;
ALTER TABLE public.printing_material_catalog ENABLE ROW LEVEL SECURITY;
CREATE POLICY "signed in read printing catalog" ON public.printing_material_catalog FOR SELECT TO authenticated USING (auth.uid() IS NOT NULL);
CREATE POLICY "admin write printing catalog" ON public.printing_material_catalog FOR ALL TO authenticated USING (private.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (private.has_role(auth.uid(), 'admin'::public.app_role));

CREATE FUNCTION private.sync_printing_material_catalog() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
  IF NEW.active AND NEW.process = '3d_printing' THEN
    INSERT INTO public.printing_material_catalog (material_id, code, name, family, in_stock)
    VALUES (NEW.id, NEW.code, NEW.name, NEW.family, COALESCE(NEW.stock_kg, 0) > 0)
    ON CONFLICT (material_id) DO UPDATE SET code = EXCLUDED.code, name = EXCLUDED.name, family = EXCLUDED.family, in_stock = EXCLUDED.in_stock;
  ELSE
    DELETE FROM public.printing_material_catalog WHERE material_id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION private.sync_printing_material_catalog() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.sync_printing_material_catalog() TO service_role;
CREATE TRIGGER sync_printing_material_catalog AFTER INSERT OR UPDATE ON public.materials FOR EACH ROW EXECUTE FUNCTION private.sync_printing_material_catalog();

INSERT INTO public.printing_material_catalog (material_id, code, name, family, in_stock)
SELECT id, code, name, family, COALESCE(stock_kg, 0) > 0 FROM public.materials WHERE active AND process = '3d_printing';
COMMENT ON TABLE public.printing_material_catalog IS 'Customer-safe 3D printing catalog, synchronized under the materials writer permissions; never contains purchase costs, exact stock or internal notes.';