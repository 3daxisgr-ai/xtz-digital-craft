DROP POLICY "admin write printing catalog" ON public.printing_material_catalog;
REVOKE INSERT, UPDATE, DELETE ON public.printing_material_catalog FROM authenticated;
ALTER FUNCTION private.sync_printing_material_catalog() SECURITY DEFINER;