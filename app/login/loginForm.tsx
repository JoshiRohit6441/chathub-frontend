"use client";
import CommonLoader from "@/component/loader/CommonLoader";
import { useLoginUserMutation } from "@/redux/features/AuthAPI";
import { setToken } from "@/redux/services/authSlice";
import { loginValidationSchema } from "@/utils/formikValidations";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";

export default function LoginForm() {
  const router = useRouter();
  const dispatch = useDispatch();

  const initialValues = {
    email: "",
    password: "",
  };

  const [login, { isLoading }] = useLoginUserMutation();

  const { values, handleChange, handleBlur, handleSubmit, errors, touched } =
    useFormik({
      initialValues,
      validationSchema: loginValidationSchema,
      onSubmit: async (values) => {
        try {
          const resp = await login(values).unwrap();
          toast.success("Login successful");
          dispatch(setToken(resp?.data?.token));

          router.push("/chat");
        } catch (err) {
          console.log("err:", err);
        }
      },
    });

  return (
    <div className="my-20 py-14 text-center px-6">
      <div className="max-w-xl mx-auto">
        <div className="bg-[#242424] p-6 rounded-xl border border-transparent hover:border-white transition-all duration-300">
          <p className="text-center text-3xl font-semibold text-white mb-2 underline">
            Login
          </p>

          <form className="text-center" onSubmit={handleSubmit}>
            <div className="mt-2">
              <Input
                label="Email"
                type="email"
                name="email"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.email && touched.email && (
                <p className="text-red-500 text-sm text-start">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="mt-2">
              <Input
                label="Password"
                type="password"
                name="password"
                value={values.password}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.password && touched.password && (
                <p className="text-red-500 text-sm text-start">
                  {errors.password}
                </p>
              )}
            </div>

            <div className="mt-4">
              <Button type="submit" isLoading={isLoading}>
                Login
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
